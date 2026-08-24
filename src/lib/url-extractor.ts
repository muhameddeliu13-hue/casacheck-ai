import * as cheerio from "cheerio";

/**
 * Estrae il titolo e il testo principale di una pagina web pubblica a partire
 * da un URL, per pre-compilare il form con il contenuto dell'annuncio.
 *
 * Nota: è un'estrazione "best effort" del testo visibile della pagina, non
 * uno scraping strutturato dei singoli campi del portale immobiliare. Alcuni
 * siti (soprattutto quelli fortemente basati su JavaScript) potrebbero non
 * restituire tutto il contenuto: in quel caso l'utente può comunque
 * incollare/integrare manualmente il testo mancante.
 */

export class UrlFetchError extends Error {
  constructor(
    message: string,
    public readonly code: "INVALID_URL" | "BLOCKED_HOST" | "FETCH_FAILED" | "EMPTY_CONTENT"
  ) {
    super(message);
    this.name = "UrlFetchError";
  }
}

const BLOCKED_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^169\.254\./,
  /^\[?::1\]?$/,
];

/** Esportata per essere testata direttamente, senza effettuare richieste di rete. */
export function assertSafeUrl(rawUrl: string): URL {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new UrlFetchError("Il link non è valido.", "INVALID_URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UrlFetchError("Sono supportati solo link http/https.", "INVALID_URL");
  }

  if (BLOCKED_HOSTNAME_PATTERNS.some((pattern) => pattern.test(url.hostname))) {
    throw new UrlFetchError("Questo indirizzo non può essere recuperato.", "BLOCKED_HOST");
  }

  return url;
}

export interface ExtractedListingContent {
  title: string | null;
  text: string;
  sourceUrl: string;
}

const MAX_TEXT_LENGTH = 12000;
const FETCH_TIMEOUT_MS = 10000;

/**
 * Scarica una pagina pubblica e ne estrae titolo e testo visibile principale.
 * Non aggira paywall, login o protezioni anti-bot: se il sito blocca la
 * richiesta, viene sollevato un errore gestito.
 */
export async function extractListingContentFromUrl(rawUrl: string): Promise<ExtractedListingContent> {
  const url = assertSafeUrl(rawUrl);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let html: string;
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
      throw new UrlFetchError(
        `La pagina ha risposto con un errore (${response.status}). Prova a incollare il testo manualmente.`,
        "FETCH_FAILED"
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new UrlFetchError(
        "Il link non punta a una pagina web leggibile. Prova a incollare il testo manualmente.",
        "FETCH_FAILED"
      );
    }

    html = await response.text();
  } catch (err) {
    if (err instanceof UrlFetchError) throw err;
    throw new UrlFetchError(
      "Non è stato possibile leggere la pagina (potrebbe bloccare l'accesso automatico). Prova a incollare il testo manualmente.",
      "FETCH_FAILED"
    );
  } finally {
    clearTimeout(timeout);
  }

  const $ = cheerio.load(html);
  $("script, style, noscript, svg, iframe, header nav, footer nav").remove();

  const ogTitle = $('meta[property="og:title"]').attr("content");
  const titleTag = $("title").first().text();
  const title = (ogTitle || titleTag || "").trim().slice(0, 200) || null;

  const mainCandidates = [
    $("main"),
    $("article"),
    $('[class*="description" i]'),
    $('[class*="annuncio" i]'),
    $('[id*="description" i]'),
  ].filter((el) => el.length > 0);

  const source = mainCandidates.length > 0 ? mainCandidates[0] : $("body");

  const rawText = source
    .find("h1, h2, h3, h4, p, li, span, div")
    .contents()
    .filter((_, node) => node.type === "text")
    .map((_, node) => ($(node).text() ?? "").trim())
    .get()
    .filter(Boolean)
    .join("\n");

  const fallbackText = rawText.length > 50 ? rawText : $("body").text();

  const cleanedText = fallbackText
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line.length > 1)
    .join("\n")
    .slice(0, MAX_TEXT_LENGTH);

  if (cleanedText.length < 30) {
    throw new UrlFetchError(
      "Non è stato possibile estrarre testo utile da questa pagina (potrebbe richiedere JavaScript per caricare i contenuti). Prova a incollare il testo manualmente.",
      "EMPTY_CONTENT"
    );
  }

  return { title, text: cleanedText, sourceUrl: url.toString() };
}
