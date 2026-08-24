import { z } from "zod";

/**
 * Schema centrale dell'output di analisi di CasaCheck AI.
 * Ogni campo è progettato per non creare falsa precisione:
 * quando un dato non è disponibile va sempre dichiarato esplicitamente
 * come "Non dichiarato", "Da verificare" o "Impossibile determinarlo dai dati forniti".
 */

export const ConfidenceLevel = z.enum(["bassa", "media", "alta"]);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevel>;

export const RiskLevel = z.enum(["positivo", "da_verificare", "critico"]);
export type RiskLevel = z.infer<typeof RiskLevel>;

export const Severity = z.enum(["informativa", "attenzione", "alta", "critica"]);
export type Severity = z.infer<typeof Severity>;

export const AnalysisConfidence = z.enum(["basso", "medio", "alto"]);
export type AnalysisConfidence = z.infer<typeof AnalysisConfidence>;

export const SourceType = z.enum(["testo_annuncio", "immagine", "pdf", "campo_form", "non_disponibile"]);
export type SourceType = z.infer<typeof SourceType>;

export const FactSource = z.object({
  type: SourceType,
  detail: z.string().min(1).describe("Es. 'APE, pagina 1' oppure 'Testo annuncio, paragrafo 2'"),
});
export type FactSource = z.infer<typeof FactSource>;

export const ExtractedFact = z.object({
  label: z.string().min(1),
  value: z.string().min(1).describe("Usare 'Non dichiarato' o 'Da verificare' se assente"),
  source: FactSource,
  confidence: ConfidenceLevel,
  note: z.string().optional(),
});
export type ExtractedFact = z.infer<typeof ExtractedFact>;

export const CategoryKey = z.enum([
  "trasparenza",
  "prezzo_economico",
  "situazione_giuridica",
  "conformita_urbanistica_catastale",
  "condizioni_tecniche",
  "efficienza_energetica",
  "condominio",
  "liquidita_rivendibilita",
  "completezza_documentazione",
]);
export type CategoryKey = z.infer<typeof CategoryKey>;

export const CategoryScore = z.object({
  category: CategoryKey,
  label: z.string(),
  score: z.number().min(0).max(100),
  riskLevel: RiskLevel,
  explanation: z.string().min(1),
  evidence: z.array(z.string()).default([]),
  recommendedChecks: z.array(z.string()).default([]),
});
export type CategoryScore = z.infer<typeof CategoryScore>;

export const RedFlag = z.object({
  id: z.string(),
  title: z.string().min(1),
  severity: Severity,
  explanation: z.string().min(1),
  evidenceQuote: z.string().min(1).describe("Frase o dato da cui deriva l'anomalia"),
  possibleConsequence: z.string().min(1),
  recommendedAction: z.string().min(1),
  professionalToInvolve: z.string().optional(),
  confidence: ConfidenceLevel,
  origin: z.enum(["regola", "ai", "regola+ai"]),
});
export type RedFlag = z.infer<typeof RedFlag>;

export const PositiveSignal = z.object({
  title: z.string().min(1),
  explanation: z.string().min(1),
  evidenceQuote: z.string().optional(),
});
export type PositiveSignal = z.infer<typeof PositiveSignal>;

export const MissingInformation = z.object({
  label: z.string().min(1),
  whyItMatters: z.string().min(1),
});
export type MissingInformation = z.infer<typeof MissingInformation>;

export const EnergyAnalysis = z.object({
  declaredClass: z.string().default("Non dichiarato"),
  whatTheClassMeans: z.string().optional(),
  availableData: z.array(z.string()).default([]),
  elementsToCheck: z.array(z.string()).default([]),
  possibleInterventions: z.array(z.string()).default([]),
  questionsForSeller: z.array(z.string()).default([]),
  dataSource: z.string().optional(),
});
export type EnergyAnalysis = z.infer<typeof EnergyAnalysis>;

export const CostEntryType = z.enum(["dichiarato", "calcolo", "stima", "sconosciuto"]);
export type CostEntryType = z.infer<typeof CostEntryType>;

export const CostEntry = z.object({
  label: z.string().min(1),
  type: CostEntryType,
  value: z.string().min(1).describe("Importo o descrizione testuale; 'Da preventivare' se sconosciuto"),
  note: z.string().optional(),
});
export type CostEntry = z.infer<typeof CostEntry>;

export const DocumentToRequest = z.object({
  name: z.string().min(1),
  reason: z.string().min(1),
});
export type DocumentToRequest = z.infer<typeof DocumentToRequest>;

export const ProfessionalCheck = z.object({
  professional: z.string().min(1),
  reason: z.string().min(1),
});
export type ProfessionalCheck = z.infer<typeof ProfessionalCheck>;

export const PhotoFinding = z.object({
  photoLabel: z.string().min(1).describe("Es. 'Foto 2' o nome del file caricato"),
  indicator: z.string().min(1).describe("Es. 'Possibile umidità', 'Infissi datati'"),
  areaDescription: z.string().optional(),
  explanation: z.string().min(1),
  confidence: ConfidenceLevel,
  alternativeInterpretation: z.string().optional(),
  recommendedCheck: z.string().min(1),
});
export type PhotoFinding = z.infer<typeof PhotoFinding>;

export const AnalysisResultSchema = z.object({
  propertySummary: z.string().min(1),
  verdict: z.string().min(1).describe("Verdetto immediato in una frase, mostrato in cima al report"),
  extractedFacts: z.array(ExtractedFact).default([]),
  overallScore: z.number().min(0).max(100),
  opportunityScore: z.number().min(0).max(100).describe("Convenienza economica: prezzo, mercato, rivendibilità"),
  riskScore: z.number().min(0).max(100).describe("Livello di rischio complessivo: 0 = nessun rischio rilevato, 100 = rischio massimo"),
  analysisConfidence: AnalysisConfidence,
  dataCompleteness: z.number().min(0).max(100),
  categoryScores: z.array(CategoryScore).min(1),
  redFlags: z.array(RedFlag).default([]),
  positiveSignals: z.array(PositiveSignal).default([]),
  missingInformation: z.array(MissingInformation).default([]),
  energyAnalysis: EnergyAnalysis,
  possibleAdditionalCosts: z.array(CostEntry).default([]),
  documentsToRequest: z.array(DocumentToRequest).default([]),
  questionsToAsk: z.array(z.string()).default([]),
  professionalChecks: z.array(ProfessionalCheck).default([]),
  photoFindings: z.array(PhotoFinding).default([]),
  finalAssessment: z.string().min(1),
  sources: z.array(z.string()).default([]),
  isDemo: z.boolean().default(false),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

// --- Input dal form ---

export const PropertyPurpose = z.enum(["prima_casa", "seconda_casa", "investimento"]);
export type PropertyPurpose = z.infer<typeof PropertyPurpose>;

export const PropertyInputSchema = z.object({
  title: z.string().min(3, "Inserisci un titolo di almeno 3 caratteri").max(200),
  url: z.union([z.string().url("Il link non è valido"), z.literal("")]).optional(),
  listingText: z
    .string()
    .min(30, "Incolla il testo completo dell'annuncio (almeno 30 caratteri)")
    .max(20000, "Il testo dell'annuncio è troppo lungo"),
  price: z
    .string()
    .max(50)
    .optional()
    .or(z.literal("")),
  location: z.string().min(2, "Indica il comune o la località").max(200),
  declaredSurface: z.string().max(150).optional().or(z.literal("")),
  condoFees: z.string().max(150).optional().or(z.literal("")),
  energyClass: z.string().max(20).optional().or(z.literal("")),
  purpose: PropertyPurpose,
  consentToFileAnalysis: z.boolean(),
});
export type PropertyInput = z.infer<typeof PropertyInputSchema>;

export const MAX_FILES = 8;
export const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const UploadedFileMetaSchema = z.object({
  name: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  base64: z.string(),
});
export type UploadedFileMeta = z.infer<typeof UploadedFileMetaSchema>;

export const AnalyzeRequestSchema = z.object({
  property: PropertyInputSchema,
  files: z.array(UploadedFileMetaSchema).max(MAX_FILES).default([]),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
