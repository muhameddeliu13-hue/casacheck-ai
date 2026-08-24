import type { AnalysisResult } from "./schema";

const SEVERITY_LABEL: Record<string, string> = {
  informativa: "Informativa",
  attenzione: "Attenzione",
  alta: "Rilevanza alta",
  critica: "Critica",
};

const RISK_LABEL: Record<string, string> = {
  positivo: "Positivo",
  da_verificare: "Da verificare",
  critico: "Criticità",
};

function section(title: string): string {
  const line = "-".repeat(title.length);
  return `\n${title}\n${line}\n`;
}

/**
 * Genera una versione testuale del report, pensata per essere scaricata,
 * archiviata o inviata via email/messaggio prima di un appuntamento con
 * l'agente o con un professionista.
 */
export function formatReportAsText(report: AnalysisResult): string {
  const lines: string[] = [];

  lines.push("CASACHECK AI — REPORT DI ANALISI");
  lines.push(report.isDemo ? "(Report generato in modalità demo)" : "");
  lines.push(`Data: ${new Date().toLocaleDateString("it-IT")}`);
  lines.push("");
  lines.push(`Punteggio complessivo: ${report.overallScore}/100`);
  lines.push(`Affidabilità dell'analisi: ${report.analysisConfidence}`);
  lines.push(`Completezza dei dati: ${report.dataCompleteness}%`);

  lines.push(section("SINTESI"));
  lines.push(report.propertySummary);

  lines.push(section("DATI PRINCIPALI ESTRATTI"));
  if (report.extractedFacts.length === 0) {
    lines.push("Nessun dato estratto.");
  } else {
    for (const fact of report.extractedFacts) {
      lines.push(`- ${fact.label}: ${fact.value} (fonte: ${fact.source.detail}, confidenza: ${fact.confidence})`);
    }
  }

  lines.push(section("VALUTAZIONE PER CATEGORIA"));
  for (const cat of report.categoryScores) {
    lines.push(`- ${cat.label}: ${cat.score}/100 — ${RISK_LABEL[cat.riskLevel] ?? cat.riskLevel}`);
    lines.push(`  ${cat.explanation}`);
  }

  lines.push(section("ANOMALIE E SEGNALI DA VERIFICARE"));
  if (report.redFlags.length === 0) {
    lines.push("Nessuna anomalia rilevata nei dati forniti.");
  } else {
    for (const flag of report.redFlags) {
      lines.push(`- [${SEVERITY_LABEL[flag.severity] ?? flag.severity}] ${flag.title}`);
      lines.push(`  ${flag.explanation}`);
      lines.push(`  Citazione: "${flag.evidenceQuote}"`);
      lines.push(`  Azione consigliata: ${flag.recommendedAction}`);
      if (flag.professionalToInvolve) {
        lines.push(`  Professionista: ${flag.professionalToInvolve}`);
      }
    }
  }

  if (report.positiveSignals.length > 0) {
    lines.push(section("ELEMENTI POSITIVI"));
    for (const s of report.positiveSignals) {
      lines.push(`- ${s.title}: ${s.explanation}`);
    }
  }

  lines.push(section("INFORMAZIONI MANCANTI"));
  if (report.missingInformation.length === 0) {
    lines.push("Nessuna informazione rilevante risulta mancante.");
  } else {
    for (const m of report.missingInformation) {
      lines.push(`- ${m.label}: ${m.whyItMatters}`);
    }
  }

  lines.push(section("ANALISI ENERGETICA"));
  lines.push(`Classe dichiarata: ${report.energyAnalysis.declaredClass}`);
  if (report.energyAnalysis.whatTheClassMeans) {
    lines.push(report.energyAnalysis.whatTheClassMeans);
  }
  if (report.energyAnalysis.questionsForSeller.length > 0) {
    lines.push("Domande da fare al venditore:");
    for (const q of report.energyAnalysis.questionsForSeller) {
      lines.push(`  - ${q}`);
    }
  }

  lines.push(section("POSSIBILI COSTI AGGIUNTIVI"));
  for (const c of report.possibleAdditionalCosts) {
    lines.push(`- ${c.label} [${c.type}]: ${c.value}`);
  }

  lines.push(section("DOCUMENTI DA RICHIEDERE"));
  for (const d of report.documentsToRequest) {
    lines.push(`- ${d.name}: ${d.reason}`);
  }

  lines.push(section("DOMANDE DA FARE ALL'AGENTE O AL PROPRIETARIO"));
  for (const q of report.questionsToAsk) {
    lines.push(`- ${q}`);
  }

  lines.push(section("VERIFICHE PROFESSIONALI RACCOMANDATE"));
  for (const p of report.professionalChecks) {
    lines.push(`- ${p.professional}: ${p.reason}`);
  }

  lines.push(section("CONCLUSIONE OPERATIVA"));
  lines.push(report.finalAssessment);

  lines.push("");
  lines.push(
    "CasaCheck AI offre un supporto informativo e non sostituisce notaio, tecnico, avvocato, perito o certificatore energetico."
  );

  return lines.join("\n");
}
