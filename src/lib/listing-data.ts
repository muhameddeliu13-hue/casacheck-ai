import { z } from "zod";

/**
 * Schema dei dati strutturati che la pipeline di acquisizione (ListingIngestionPipeline)
 * prova a ricavare automaticamente da un link, senza che l'utente li ricompili a mano.
 *
 * Ogni campo ha uno "stato" esplicito:
 * - verificato: presente in dati strutturati espliciti della pagina (Open Graph / JSON-LD)
 * - dichiarato: individuato nel testo visibile della pagina tramite pattern espliciti
 * - inferito: dedotto con un'euristica meno diretta (bassa confidenza)
 * - mancante: non trovato; l'utente può compilarlo manualmente nella schermata di verifica
 *
 * Nessun valore viene mai inventato: un campo "mancante" resta tale finché l'utente
 * non lo conferma o lo compila.
 */

export const FieldStatus = z.enum(["verificato", "dichiarato", "inferito", "mancante"]);
export type FieldStatus = z.infer<typeof FieldStatus>;

export const IngestionFieldSourceType = z.enum([
  "open_graph",
  "json_ld",
  "html_testo",
  "campo_utente",
  "non_disponibile",
]);
export type IngestionFieldSourceType = z.infer<typeof IngestionFieldSourceType>;

export function extractedField<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    value: valueSchema.nullable(),
    status: FieldStatus,
    source: IngestionFieldSourceType,
    confidence: z.enum(["bassa", "media", "alta"]),
    conflict: z.string().nullable().optional().describe("Descrizione di un eventuale valore in conflitto trovato in un'altra fonte"),
  });
}

const StringField = extractedField(z.string());
const NumberField = extractedField(z.number());
const BooleanField = extractedField(z.boolean());

export type ExtractedFieldValue<T> = {
  value: T | null;
  status: FieldStatus;
  source: IngestionFieldSourceType;
  confidence: "bassa" | "media" | "alta";
  conflict?: string | null;
};

export function missingField<T = string>(): ExtractedFieldValue<T> {
  return { value: null, status: "mancante", source: "non_disponibile", confidence: "bassa" };
}

export const ExtractedListingDataSchema = z.object({
  title: StringField,
  description: StringField,
  price: NumberField,
  pricePerSqm: NumberField,
  address: StringField,
  comuneProvincia: StringField,
  surfaceCommercial: NumberField,
  rooms: NumberField,
  bathrooms: NumberField,
  floor: StringField,
  totalFloors: NumberField,
  elevator: BooleanField,
  balcony: BooleanField,
  terrace: BooleanField,
  garden: BooleanField,
  garage: BooleanField,
  parkingSpace: BooleanField,
  cellar: BooleanField,
  yearBuilt: NumberField,
  condition: StringField,
  heating: StringField,
  energyClass: StringField,
  condoFees: NumberField,
  saleType: StringField,
  agencyOrSeller: StringField,
  imageUrls: z.array(z.string()).default([]),
  rawText: z.string().default(""),
  suspiciousTerms: z.array(z.string()).default([]),
});
export type ExtractedListingData = z.infer<typeof ExtractedListingDataSchema>;

export function emptyExtractedListingData(rawText = ""): ExtractedListingData {
  return {
    title: missingField(),
    description: missingField(),
    price: missingField(),
    pricePerSqm: missingField(),
    address: missingField(),
    comuneProvincia: missingField(),
    surfaceCommercial: missingField(),
    rooms: missingField(),
    bathrooms: missingField(),
    floor: missingField(),
    totalFloors: missingField(),
    elevator: missingField(),
    balcony: missingField(),
    terrace: missingField(),
    garden: missingField(),
    garage: missingField(),
    parkingSpace: missingField(),
    cellar: missingField(),
    yearBuilt: missingField(),
    condition: missingField(),
    heating: missingField(),
    energyClass: missingField(),
    condoFees: missingField(),
    saleType: missingField(),
    agencyOrSeller: missingField(),
    imageUrls: [],
    rawText,
    suspiciousTerms: [],
  };
}

/** Esito di un tentativo della pipeline di acquisizione. */
export const IngestionOutcomeStatus = z.enum([
  "importato",
  "importato_parziale",
  "richiede_conferma",
  "bloccato",
  "errore",
]);
export type IngestionOutcomeStatus = z.infer<typeof IngestionOutcomeStatus>;

export const IngestionResultSchema = z.object({
  status: IngestionOutcomeStatus,
  message: z.string(),
  data: ExtractedListingDataSchema,
  sourceUrl: z.string().nullable(),
});
export type IngestionResult = z.infer<typeof IngestionResultSchema>;
