import type { CategoryKey, CategoryScore, RedFlag, Severity } from "./schema";

/**
 * Calcola un punteggio complessivo prudente a partire dai punteggi di categoria
 * e dai red flag rilevati. Non deve creare falsa precisione: viene sempre
 * accompagnato dal livello di completezza dei dati (vedi computeDataCompleteness).
 */

const SEVERITY_PENALTY: Record<Severity, number> = {
  critica: 18,
  alta: 10,
  attenzione: 4,
  informativa: 0,
};

export function computeOverallScore(categoryScores: CategoryScore[], redFlags: RedFlag[]): number {
  if (categoryScores.length === 0) return 0;

  const avgCategoryScore =
    categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length;

  const penalty = redFlags.reduce((sum, f) => sum + SEVERITY_PENALTY[f.severity], 0);

  const score = Math.round(avgCategoryScore - penalty * 0.5);
  return Math.max(0, Math.min(100, score));
}

const OPPORTUNITY_CATEGORIES: CategoryKey[] = ["prezzo_economico", "liquidita_rivendibilita", "trasparenza"];
const RISK_CATEGORIES: CategoryKey[] = [
  "situazione_giuridica",
  "conformita_urbanistica_catastale",
  "condizioni_tecniche",
  "condominio",
  "efficienza_energetica",
];

/**
 * Punteggio di convenienza economica (0-100): quanto l'affare appare
 * vantaggioso in base a prezzo, mercato e rivendibilità dichiarati/analizzati.
 * Non tiene conto dei rischi: un prezzo interessante non deve mai
 * "nascondere" criticità gravi, per questo riskScore resta sempre separato.
 */
export function computeOpportunityScore(categoryScores: CategoryScore[]): number {
  const relevant = categoryScores.filter((c) => OPPORTUNITY_CATEGORIES.includes(c.category));
  if (relevant.length === 0) return 0;
  const avg = relevant.reduce((sum, c) => sum + c.score, 0) / relevant.length;
  return Math.max(0, Math.min(100, Math.round(avg)));
}

/**
 * Punteggio di rischio (0-100, dove 100 = rischio massimo): combina le
 * categorie a maggior impatto su sicurezza giuridica/tecnica con la
 * gravità dei red flag rilevati. Calcolato indipendentemente dal prezzo.
 */
export function computeRiskScore(categoryScores: CategoryScore[], redFlags: RedFlag[]): number {
  const relevant = categoryScores.filter((c) => RISK_CATEGORIES.includes(c.category));
  const avgCategoryRisk =
    relevant.length > 0 ? 100 - relevant.reduce((sum, c) => sum + c.score, 0) / relevant.length : 50;

  const flagPenalty = redFlags.reduce((sum, f) => sum + SEVERITY_PENALTY[f.severity], 0);

  const score = Math.round(avgCategoryRisk * 0.6 + Math.min(100, flagPenalty * 1.5) * 0.4);
  return Math.max(0, Math.min(100, score));
}

/**
 * Stima quanto sono completi i dati forniti dall'utente (0-100), a partire
 * dal numero di campi valorizzati e dalla presenza di allegati.
 */
export function computeDataCompleteness(input: {
  hasPrice: boolean;
  hasSurface: boolean;
  hasCondoFees: boolean;
  hasEnergyClass: boolean;
  hasUrl: boolean;
  filesCount: number;
  listingTextLength: number;
}): number {
  let score = 0;
  const weights = {
    hasPrice: 12,
    hasSurface: 12,
    hasCondoFees: 8,
    hasEnergyClass: 12,
    hasUrl: 6,
  };

  if (input.hasPrice) score += weights.hasPrice;
  if (input.hasSurface) score += weights.hasSurface;
  if (input.hasCondoFees) score += weights.hasCondoFees;
  if (input.hasEnergyClass) score += weights.hasEnergyClass;
  if (input.hasUrl) score += weights.hasUrl;

  // Lunghezza del testo dell'annuncio: più dettagli, più contesto per l'analisi.
  score += Math.min(30, Math.floor(input.listingTextLength / 60));

  // Allegati (immagini, PDF): fino a 20 punti.
  score += Math.min(20, input.filesCount * 5);

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function dataCompletenessToAnalysisConfidence(
  dataCompleteness: number
): "basso" | "medio" | "alto" {
  if (dataCompleteness < 35) return "basso";
  if (dataCompleteness < 70) return "medio";
  return "alto";
}
