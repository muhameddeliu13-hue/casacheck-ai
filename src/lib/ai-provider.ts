import type { AnalysisResult, PropertyInput, UploadedFileMeta } from "./schema";

/**
 * Astrazione del provider AI. Permette di aggiungere in futuro altri provider
 * (OpenAI, modelli locali, ecc.) senza modificare il resto dell'applicazione:
 * basta implementare questa interfaccia e registrare il nuovo provider
 * in `getAIProvider()`.
 */
export interface AIAnalysisInput {
  property: PropertyInput;
  files: UploadedFileMeta[];
}

export interface AIProvider {
  readonly name: string;
  /** Indica se il provider è pronto per l'uso (es. chiave API configurata). */
  isConfigured(): boolean;
  /** Esegue l'analisi e restituisce un risultato conforme allo schema, oppure lancia un errore gestito. */
  analyzeProperty(input: AIAnalysisInput): Promise<AnalysisResult>;
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly code: "NOT_CONFIGURED" | "INVALID_OUTPUT" | "PROVIDER_ERROR"
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}
