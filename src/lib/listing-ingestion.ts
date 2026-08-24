import * as cheerio from "cheerio";
import type { CheerioAPI } from "cheerio";
import {
  emptyExtractedListingData,
  type ExtractedListingData,
  type ExtractedFieldValue,
  type IngestionResult,
} from "./listing-data";
import { assertSafeUrl, UrlFetchError } from "./url-extractor";

/**
 * ListingIngestionPipeline
 * ------------------------
 * Prova, in ordine, le strategie elencate di seguito per acquisire i dati di
 * un annuncio a partire da un URL, senza mai aggirare protezioni anti-bot,
 * login o paywall e senza mai inventare un valore:
 *
 *  1. normalizzazione e validazione dell'URL (blocco SSRF di base);
 *  2. recupero della pagina pubblica e lettura dei metadati Open Graph;
 *  3. estrazione di dati strutturati JSON-LD (schema.org), quando presenti;
 *  4. parsing euristico del testo HTML visibile (pattern per prezzo,
 *     superficie, locali, ecc. tipici degli annunci italiani);
 *  5. se nulla di quanto sopra produce testo utile, la pipeline segnala che
 *     il portale non consente l'importazione automatica: a quel punto tocca
 *     all'utente incollare il testo o caricare screenshot/PDF (gestito nel
 *     componente del form, non in questa pipeline).
 *
 * Non esiste, in questa versione, un adapter dedicato per singoli portali
 * né un provider OCR esterno: sarebbero passi successivi che richiedono
 * credenziali/servizi non disponibili in questo ambiente. Vengono dichiarati
 * esplicitamente come non implementati, invece di essere simulati.
 */

const FETCH_TIMEOUT_MS = 10000;
const MAX_TEXT_LENGTH = 12000;

interface FetchedPage {
  $: CheerioAPI;
  html: string;
  finalUrl: string;
}

async function fetchPage(url: URL): Promise<FetchedPage> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CasaCheckAI/1.0; +https://casacheck-ai.example/bot) - lettura pagina pubblica su richiesta dell'utente",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "it-IT,it;q=0.9",
      },
    });

    if (!response.ok) {
      throw new UrlFetchError(`La pagina ha risposto con un errore (${response.status}).`, "FETCH_FAILED");
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new UrlFetchError("Il link non punta a una pagina web leggibile.", "FETCH_FAILED");
    }

    const html = await response.text();
    return { $: cheerio.load(html), html, finalUrl: response.url || url.toString() };
  } catch (err) {
    if (err instanceof UrlFetchError) throw err;
    throw new UrlFetchError(
      "Non è stato possibile leggere la pagina (potrebbe bloccare l'accesso automatico).",
      "FETCH_FAILED"
    );
  } finally {
    clearTimeout(timeout);
  }
}

function field<T>(
  value: T | null,
  status: ExtractedFieldValue<T>["status"],
  source: ExtractedFieldValue<T>["source"],
  confidence: ExtractedFieldValue<T>["confidence"]
): ExtractedFieldValue<T> {
  return { value, status, source, confidence };
}

function readOpenGraph($: CheerioAPI) {
  const get = (prop: string) => $(`meta[property="${prop}"]`).attr("content")?.trim() || null;
  return {
    title: get("og:title"),
    description: get("og:description"),
    image: get("og:image"),
    priceAmount: get("product:price:amount") ?? get("og:price:amount"),
    priceCurrency: get("product:price:currency") ?? get("og:price:currency"),
  };
}

/** Estrae il primo blocco JSON-LD che assomiglia a un'inserzione immobiliare. */
function readJsonLd($: CheerioAPI): Record<string, unknown> | null {
  const scripts = $('script[type="application/ld+json"]').toArray();
  for (const el of scripts) {
    const raw = $(el).contents().text();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const candidates = Array.isArray(parsed) ? parsed : [parsed];
      for (const candidate of candidates) {
        const type = String(candidate?.["@type"] ?? "").toLowerCase();
        if (
          type.includes("realestate") ||
          type.includes("product") ||
          type.includes("offer") ||
          candidate?.offers
        ) {
          return candidate as Record<string, unknown>;
        }
      }
    } catch {
      // JSON-LD malformato: lo ignoriamo senza interrompere l'analisi.
    }
  }
  return null;
}

function extractMainVisibleText($: CheerioAPI): string {
  $("script, style, noscript, svg, iframe, header nav, footer nav").remove();

  const candidates = [
    $("main"),
    $("article"),
    $('[class*="description" i]'),
    $('[class*="annuncio" i]'),
    $('[id*="description" i]'),
  ].filter((el) => el.length > 0);

  const source = candidates.length > 0 ? candidates[0] : $("body");

  const rawText = source
    .find("h1, h2, h3, h4, p, li, span, div")
    .contents()
    .filter((_, node) => node.type === "text")
    .map((_, node) => ($(node).text() ?? "").trim())
    .get()
    .filter(Boolean)
    .join("\n");

  const fallbackText = rawText.length > 50 ? rawText : $("body").text();

  return fallbackText
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 1)
    .join("\n")
    .slice(0, MAX_TEXT_LENGTH);
}

const SUSPICIOUS_TERM_PATTERNS: Array<{ term: string; pattern: RegExp }> = [
  { term: "nuda proprietà", pattern: /nuda\s+propriet[aà]/i },
  { term: "usufrutto", pattern: /usufrutto/i },
  { term: "vendita di una quota", pattern: /vendita\s+(?:di\s+)?(?:una\s+)?quota/i },
  { term: "immobile occupato", pattern: /immobile\s+occupat[oa]/i },
  { term: "asta giudiziaria", pattern: /asta\s+giudiziari/i },
  { term: "da regolarizzare", pattern: /da\s+regolarizzare/i },
  { term: "condono", pattern: /condono/i },
  { term: "sanatoria", pattern: /sanatoria/i },
  { term: "stato di fatto", pattern: /nello\s+stato\s+di\s+fatto/i },
  { term: "bagno da realizzare", pattern: /bagno\s+(?:assente|da\s+realizzare)/i },
];

function parseItalianNumber(raw: string): number | null {
  const cleaned = raw
    .replace(/[€\s]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Esportata per essere testata direttamente sul solo testo, senza rete. */
export function extractHeuristicFields(text: string): Partial<ExtractedListingData> {
  const result: Partial<ExtractedListingData> = {};

  const priceMatch = text.match(/€\s?([\d.,]{4,12})|([\d.,]{4,12})\s?€/);
  if (priceMatch) {
    const raw = priceMatch[1] ?? priceMatch[2];
    const value = parseItalianNumber(raw);
    if (value) result.price = field(value, "dichiarato", "html_testo", "media");
  }

  const surfaceMatch = text.match(/(\d{2,4})\s?m(?:q|²)/i);
  if (surfaceMatch) {
    const value = Number(surfaceMatch[1]);
    if (Number.isFinite(value)) result.surfaceCommercial = field(value, "dichiarato", "html_testo", "media");
  }

  const roomsMatch = text.match(/(\d+)\s?local[ei]/i);
  if (roomsMatch) {
    result.rooms = field(Number(roomsMatch[1]), "dichiarato", "html_testo", "media");
  } else {
    const roomWords: Record<string, number> = {
      monolocale: 1,
      bilocale: 2,
      trilocale: 3,
      quadrilocale: 4,
      pentalocale: 5,
    };
    for (const [word, n] of Object.entries(roomWords)) {
      if (new RegExp(word, "i").test(text)) {
        result.rooms = field(n, "inferito", "html_testo", "bassa");
        break;
      }
    }
  }

  const bathroomsMatch = text.match(/(\d+)\s?bagn[io]/i);
  if (bathroomsMatch) {
    result.bathrooms = field(Number(bathroomsMatch[1]), "dichiarato", "html_testo", "media");
  }

  const floorMatch = text.match(/(\d+)\s?°?\s?piano/i) ?? text.match(/piano\s?(terra|rialzato|attico)/i);
  if (floorMatch) {
    result.floor = field(floorMatch[1] ?? floorMatch[0], "dichiarato", "html_testo", "media");
  }

  const yearMatch = text.match(/costruit[oa]\s+nel\s+(\d{4})|anno\s+di\s+costruzione[:\s]+(\d{4})/i);
  if (yearMatch) {
    const value = Number(yearMatch[1] ?? yearMatch[2]);
    if (value > 1800 && value <= new Date().getFullYear() + 1) {
      result.yearBuilt = field(value, "dichiarato", "html_testo", "media");
    }
  }

  const energyMatch = text.match(/classe\s+energetica\s*[:\s]?\s*([A-G][1-4]?)\b/i);
  if (energyMatch) {
    result.energyClass = field(energyMatch[1].toUpperCase(), "dichiarato", "html_testo", "media");
  }

  const condoFeesMatch = text.match(/spese\s+condominiali[:\s]+(?:di\s+)?€?\s?([\d.,]+)\s?€?(?:\s?\/\s?mese)?/i);
  if (condoFeesMatch) {
    const value = parseItalianNumber(condoFeesMatch[1]);
    if (value) result.condoFees = field(value, "dichiarato", "html_testo", "media");
  }

  const boolFlag = (
    positivePattern: RegExp,
    negativePattern?: RegExp
  ): ExtractedFieldValue<boolean> | undefined => {
    if (negativePattern && negativePattern.test(text)) {
      return field(false, "dichiarato", "html_testo", "media");
    }
    if (positivePattern.test(text)) {
      return field(true, "dichiarato", "html_testo", "media");
    }
    return undefined;
  };

  const elevator = boolFlag(/ascensore/i, /senza\s+ascensore|assenza\s+di\s+ascensore/i);
  if (elevator) result.elevator = elevator;
  const balcony = boolFlag(/balcon[ei]/i);
  if (balcony) result.balcony = balcony;
  const terrace = boolFlag(/terrazz[oi]/i);
  if (terrace) result.terrace = terrace;
  const garden = boolFlag(/giardino/i);
  if (garden) result.garden = garden;
  const garage = boolFlag(/garage/i);
  if (garage) result.garage = garage;
  const parkingSpace = boolFlag(/posto\s+auto/i);
  if (parkingSpace) result.parkingSpace = parkingSpace;
  const cellar = boolFlag(/cantina/i);
  if (cellar) result.cellar = cellar;

  const heatingMatch = text.match(/riscaldamento\s+(autonomo|centralizzato)/i);
  if (heatingMatch) {
    result.heating = field(heatingMatch[1].toLowerCase(), "dichiarato", "html_testo", "media");
  }

  const saleType = /asta\s+giudiziari/i.test(text)
    ? "Asta giudiziaria"
    : /vendita\s+giudiziari/i.test(text)
      ? "Vendita giudiziaria"
      : null;
  if (saleType) {
    result.saleType = field(saleType, "dichiarato", "html_testo", "alta");
  }

  result.suspiciousTerms = SUSPICIOUS_TERM_PATTERNS.filter((t) => t.pattern.test(text)).map((t) => t.term);

  return result;
}

export interface IngestFromUrlInput {
  url: string;
}

/**
 * Punto di ingresso principale della pipeline: acquisisce un annuncio a
 * partire da un URL, restituendo sempre un IngestionResult, anche in caso di
 * fallimento (mai un'eccezione non gestita verso il chiamante HTTP).
 */
export async function ingestListingFromUrl({ url: rawUrl }: IngestFromUrlInput): Promise<IngestionResult> {
  let url: URL;
  try {
    url = assertSafeUrl(rawUrl);
  } catch (err) {
    return {
      status: "errore",
      message: err instanceof UrlFetchError ? err.message : "Link non valido.",
      data: emptyExtractedListingData(),
      sourceUrl: null,
    };
  }

  let page: FetchedPage;
  try {
    page = await fetchPage(url);
  } catch (err) {
    return {
      status: "bloccato",
      message:
        err instanceof UrlFetchError
          ? `${err.message} Il portale potrebbe non consentire l'importazione automatica: carica gli screenshot oppure incolla il testo.`
          : "Il portale non consente l'importazione automatica: carica gli screenshot oppure incolla il testo.",
      data: emptyExtractedListingData(),
      sourceUrl: url.toString(),
    };
  }

  const { $ } = page;
  const og = readOpenGraph($);
  const jsonLd = readJsonLd($);
  const text = extractMainVisibleText($);

  const data = emptyExtractedListingData(text);

  // 1. Dati strutturati (massima fiducia): Open Graph e JSON-LD.
  if (og.title) data.title = field(og.title, "verificato", "open_graph", "alta");
  if (og.description) data.description = field(og.description, "verificato", "open_graph", "alta");
  if (og.image) data.imageUrls = [og.image];
  if (og.priceAmount) {
    const value = parseItalianNumber(og.priceAmount);
    if (value) data.price = field(value, "verificato", "open_graph", "alta");
  }

  if (jsonLd) {
    const offers = (jsonLd.offers as Record<string, unknown> | undefined) ?? undefined;
    const priceRaw = offers?.price ?? jsonLd.price;
    if (priceRaw !== undefined && data.price.status === "mancante") {
      const value = typeof priceRaw === "number" ? priceRaw : parseItalianNumber(String(priceRaw));
      if (value) data.price = field(value, "verificato", "json_ld", "alta");
    }
    const addr = jsonLd.address as Record<string, unknown> | string | undefined;
    if (addr && data.address.status === "mancante") {
      const addressText =
        typeof addr === "string"
          ? addr
          : [addr.streetAddress, addr.addressLocality, addr.addressRegion].filter(Boolean).join(", ");
      if (addressText) data.address = field(addressText, "verificato", "json_ld", "alta");
    }
    const name = jsonLd.name as string | undefined;
    if (name && data.title.status === "mancante") {
      data.title = field(name, "verificato", "json_ld", "alta");
    }
  }

  // 2. Parsing euristico del testo visibile per tutto ciò che non è ancora coperto.
  const heuristics = extractHeuristicFields(text);
  for (const [key, value] of Object.entries(heuristics)) {
    const typedKey = key as keyof ExtractedListingData;
    if (typedKey === "suspiciousTerms") {
      data.suspiciousTerms = heuristics.suspiciousTerms ?? [];
      continue;
    }
    const current = data[typedKey] as ExtractedFieldValue<unknown> | undefined;
    if (current && current.status === "mancante") {
      // @ts-expect-error - assegnazione controllata campo per campo, tipi eterogenei
      data[typedKey] = value;
    }
  }

  if (text.length < 30 && data.title.status === "mancante") {
    return {
      status: "bloccato",
      message:
        "Il portale non consente l'importazione automatica (contenuto non leggibile o generato via JavaScript): carica gli screenshot oppure incolla il testo.",
      data,
      sourceUrl: page.finalUrl,
    };
  }

  const fieldsFound = Object.values(data).filter(
    (v) => v && typeof v === "object" && "status" in v && v.status !== "mancante"
  ).length;

  if (fieldsFound >= 6) {
    return {
      status: "importato",
      message: "Annuncio importato correttamente. Controlla i dati prima di avviare l'analisi.",
      data,
      sourceUrl: page.finalUrl,
    };
  }
  if (fieldsFound >= 2) {
    return {
      status: "importato_parziale",
      message: "Alcune informazioni sono state importate, altre richiedono conferma manuale.",
      data,
      sourceUrl: page.finalUrl,
    };
  }
  return {
    status: "richiede_conferma",
    message: "È stato importato solo il testo della pagina: verifica e completa i dati mancanti.",
    data,
    sourceUrl: page.finalUrl,
  };
}
