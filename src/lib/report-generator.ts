import { dedupeRedFlags, runRuleEngine } from "./rules-engine";
import {
  computeDataCompleteness,
  computeOpportunityScore,
  computeOverallScore,
  computeRiskScore,
  dataCompletenessToAnalysisConfidence,
} from "./scoring";
import type { AnalysisResult, PropertyInput, UploadedFileMeta } from "./schema";
import { getAIProvider } from "./get-ai-provider";
import { AIProviderError } from "./ai-provider";
import { DEMO_ANALYSIS_RESULT } from "./demo-data";

export interface GenerateReportInput {
  property: PropertyInput;
  files: UploadedFileMeta[];
}

export interface GenerateReportResult {
  ok: true;
  report: AnalysisResult;
}

export interface GenerateReportError {
  ok: false;
  errorCode: "NOT_CONFIGURED" | "INVALID_OUTPUT" | "PROVIDER_ERROR";
  message: string;
}

/**
 * Genera il report combinando il motore di regole deterministiche con
 * l'analisi del provider AI configurato, deduplicando i red flag e
 * ricalcolando il punteggio complessivo in modo coerente e prudente.
 */
export async function generateReport(
  input: GenerateReportInput
): Promise<GenerateReportResult | GenerateReportError> {
  const provider = getAIProvider();

  if (!provider.isConfigured()) {
    return {
      ok: false,
      errorCode: "NOT_CONFIGURED",
      message:
        "Il provider AI non è configurato su questo server. Usa la modalità demo oppure configura ANTHROPIC_API_KEY.",
    };
  }

  const ruleFlags = runRuleEngine(input.property.listingText);

  try {
    const aiResult = await provider.analyzeProperty({ property: input.property, files: input.files });

    const mergedFlags = dedupeRedFlags([...ruleFlags, ...aiResult.redFlags]);

    const dataCompleteness = computeDataCompleteness({
      hasPrice: Boolean(input.property.price),
      hasSurface: Boolean(input.property.declaredSurface),
      hasCondoFees: Boolean(input.property.condoFees),
      hasEnergyClass: Boolean(input.property.energyClass),
      hasUrl: Boolean(input.property.url),
      filesCount: input.files.length,
      listingTextLength: input.property.listingText.length,
    });

    // Media prudente tra la stima di completezza del modello e quella calcolata deterministicamente.
    const finalDataCompleteness = Math.round((dataCompleteness + aiResult.dataCompleteness) / 2);
    const overallScore = computeOverallScore(aiResult.categoryScores, mergedFlags);
    const opportunityScore = computeOpportunityScore(aiResult.categoryScores);
    const riskScore = computeRiskScore(aiResult.categoryScores, mergedFlags);

    const report: AnalysisResult = {
      ...aiResult,
      redFlags: mergedFlags,
      overallScore,
      opportunityScore,
      riskScore,
      dataCompleteness: finalDataCompleteness,
      analysisConfidence: dataCompletenessToAnalysisConfidence(finalDataCompleteness),
      isDemo: false,
    };

    return { ok: true, report };
  } catch (err) {
    if (err instanceof AIProviderError) {
      return { ok: false, errorCode: err.code, message: err.message };
    }
    return {
      ok: false,
      errorCode: "PROVIDER_ERROR",
      message: "Si è verificato un errore imprevisto durante l'analisi. Riprova più tardi.",
    };
  }
}

export function getDemoReport(): AnalysisResult {
  return DEMO_ANALYSIS_RESULT;
}
