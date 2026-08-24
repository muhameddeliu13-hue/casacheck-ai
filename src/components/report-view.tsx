"use client";

import {
  FileText,
  Flame,
  Gauge,
  ListChecks,
  MessageCircleQuestion,
  ReceiptText,
  ScrollText,
  Sparkles,
  Users,
  Info,
  Download,
  Camera,
} from "lucide-react";
import type { AnalysisResult } from "@/lib/schema";
import { StatusBadge, riskLevelToTone, severityToTone } from "./status-badge";
import { ScoreGauge } from "./score-gauge";
import { formatReportAsText } from "@/lib/format-report-text";

function downloadReport(report: AnalysisResult) {
  const text = formatReportAsText(report);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `casacheck-ai-report-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const CONFIDENCE_LABEL: Record<AnalysisResult["analysisConfidence"], string> = {
  basso: "Affidabilità dell'analisi: bassa",
  medio: "Affidabilità dell'analisi: media",
  alto: "Affidabilità dell'analisi: alta",
};

function SectionCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="app-card border border-[var(--color-gray-200)]/70 bg-white p-6 sm:p-7">
      <div className="flex items-center gap-2.5 mb-4">
        <Icon className="h-4.5 w-4.5 text-[var(--color-navy-700)]" />
        <h3 className="font-display text-lg font-semibold text-[var(--color-navy-950)]">{title}</h3>
      </div>
      {children}
    </section>
  );
}

export function ReportView({ report }: { report: AnalysisResult }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {report.isDemo ? (
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--color-status-amber-border)] bg-[var(--color-status-amber-bg)] px-4 py-2.5 text-sm text-[var(--color-status-amber-fg)]">
            <Info className="h-4 w-4 shrink-0" />
            Report generato in modalità demo, a partire da un annuncio di esempio.
          </div>
        ) : (
          <div />
        )}
        <button
          type="button"
          onClick={() => downloadReport(report)}
          className="inline-flex items-center gap-2 rounded-2xl border border-[var(--color-gray-300)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-navy-900)] hover:bg-[var(--color-gray-50)] hover:border-[var(--color-navy-700)]/40 transition-colors"
        >
          <Download className="h-4 w-4" />
          Scarica report
        </button>
      </div>

      {/* Verdetto immediato + 4 indicatori separati */}
      <section className="app-card border border-[var(--color-gray-200)]/70 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Gauge className="h-5 w-5 mt-0.5 shrink-0 text-[var(--color-navy-700)]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-gray-500)]">
              Verdetto immediato
            </p>
            <p className="mt-1 font-display text-lg sm:text-xl font-semibold text-[var(--color-navy-950)] leading-snug">
              {report.verdict}
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <ScoreGauge score={report.opportunityScore} label="Convenienza" size="sm" />
          <ScoreGauge score={report.riskScore} label="Rischio" size="sm" invert />
          <ScoreGauge score={report.dataCompleteness} label="Completezza dati" size="sm" />
          <ScoreGauge score={report.overallScore} label="Punteggio complessivo" size="sm" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <StatusBadge
            tone={
              report.analysisConfidence === "alto"
                ? "green"
                : report.analysisConfidence === "medio"
                  ? "amber"
                  : "red"
            }
            label={CONFIDENCE_LABEL[report.analysisConfidence]}
          />
        </div>

        <p className="mt-6 text-[var(--color-gray-900)] leading-relaxed">{report.propertySummary}</p>
      </section>

      {/* Dati estratti */}
      <SectionCard icon={FileText} title="Dati principali estratti">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-[var(--color-gray-500)] border-b border-[var(--color-gray-200)]">
                <th className="py-2 pr-4">Dato</th>
                <th className="py-2 pr-4">Valore</th>
                <th className="py-2 pr-4">Fonte</th>
                <th className="py-2 pr-4">Confidenza</th>
              </tr>
            </thead>
            <tbody>
              {report.extractedFacts.map((f) => (
                <tr key={f.label} className="border-b border-[var(--color-gray-100)] last:border-0 align-top">
                  <td className="py-2.5 pr-4 font-medium text-[var(--color-navy-950)] whitespace-nowrap">
                    {f.label}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--color-gray-900)]">{f.value}</td>
                  <td className="py-2.5 pr-4 text-[var(--color-gray-500)]">{f.source.detail}</td>
                  <td className="py-2.5 pr-4 text-[var(--color-gray-500)] capitalize">{f.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Punteggi per categoria */}
      <SectionCard icon={Gauge} title="Valutazione per categoria">
        <div className="grid sm:grid-cols-2 gap-4">
          {report.categoryScores.map((cat) => (
            <div key={cat.category} className="rounded-2xl border border-[var(--color-gray-200)] p-4 transition-colors hover:border-[var(--color-navy-700)]/30">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--color-navy-950)]">{cat.label}</h4>
                <StatusBadge
                  tone={riskLevelToTone(cat.riskLevel)}
                  label={
                    cat.riskLevel === "positivo"
                      ? "Positivo"
                      : cat.riskLevel === "da_verificare"
                        ? "Da verificare"
                        : "Criticità"
                  }
                />
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-[var(--color-gray-100)] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${cat.score}%`,
                    backgroundColor:
                      cat.riskLevel === "positivo"
                        ? "var(--color-status-green-fg)"
                        : cat.riskLevel === "da_verificare"
                          ? "var(--color-status-amber-fg)"
                          : "var(--color-status-red-fg)",
                  }}
                />
              </div>
              <p className="mt-3 text-sm text-[var(--color-gray-700)] leading-relaxed">{cat.explanation}</p>
              {cat.recommendedChecks.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {cat.recommendedChecks.map((c) => (
                    <li key={c} className="text-xs text-[var(--color-gray-500)]">
                      · {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Anomalie / red flags */}
      <SectionCard icon={Flame} title="Anomalie e segnali da verificare">
        {report.redFlags.length === 0 ? (
          <p className="text-sm text-[var(--color-gray-500)]">
            Nessuna anomalia rilevata nei dati forniti. Questo non garantisce l&apos;assenza di criticità non
            dichiarate.
          </p>
        ) : (
          <ul className="space-y-4">
            {report.redFlags.map((flag) => (
              <li key={flag.id} className="rounded-2xl border border-[var(--color-gray-200)] p-4 transition-colors hover:border-[var(--color-navy-700)]/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[var(--color-navy-950)]">{flag.title}</h4>
                  <StatusBadge
                    tone={severityToTone(flag.severity)}
                    label={
                      flag.severity === "informativa"
                        ? "Informativa"
                        : flag.severity === "attenzione"
                          ? "Attenzione"
                          : flag.severity === "alta"
                            ? "Rilevanza alta"
                            : "Critica"
                    }
                  />
                </div>
                <p className="mt-2 text-sm text-[var(--color-gray-700)] leading-relaxed">{flag.explanation}</p>
                <p className="mt-2 text-xs text-[var(--color-gray-500)] italic">
                  &ldquo;{flag.evidenceQuote}&rdquo;
                </p>
                <div className="mt-3 grid sm:grid-cols-2 gap-2 text-xs text-[var(--color-gray-700)]">
                  <p>
                    <span className="font-medium text-[var(--color-navy-900)]">Possibile conseguenza: </span>
                    {flag.possibleConsequence}
                  </p>
                  <p>
                    <span className="font-medium text-[var(--color-navy-900)]">Azione consigliata: </span>
                    {flag.recommendedAction}
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--color-gray-500)]">
                  {flag.professionalToInvolve && <span>Professionista: {flag.professionalToInvolve}</span>}
                  <span>Confidenza: {flag.confidence}</span>
                  <span>Origine: {flag.origin === "regola" ? "regola" : flag.origin === "ai" ? "AI" : "regola + AI"}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Analisi fotografica */}
      {report.photoFindings.length > 0 && (
        <SectionCard icon={Camera} title="Analisi fotografica">
          <p className="text-xs text-[var(--color-gray-500)] mb-4">
            Indicazioni visive individuate nelle fotografie caricate: non sono una diagnosi tecnica, solo
            elementi da far verificare a un professionista.
          </p>
          <ul className="space-y-4">
            {report.photoFindings.map((f, i) => (
              <li key={`${f.photoLabel}-${i}`} className="rounded-2xl border border-[var(--color-gray-200)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[var(--color-navy-950)]">
                    {f.indicator} <span className="text-[var(--color-gray-500)] font-normal">— {f.photoLabel}</span>
                  </h4>
                  <StatusBadge tone="amber" label={`Confidenza: ${f.confidence}`} />
                </div>
                {f.areaDescription && (
                  <p className="mt-1 text-xs text-[var(--color-gray-500)]">Area: {f.areaDescription}</p>
                )}
                <p className="mt-2 text-sm text-[var(--color-gray-700)] leading-relaxed">{f.explanation}</p>
                {f.alternativeInterpretation && (
                  <p className="mt-2 text-xs text-[var(--color-gray-500)]">
                    Interpretazione alternativa possibile: {f.alternativeInterpretation}
                  </p>
                )}
                <p className="mt-2 text-xs text-[var(--color-navy-800)] font-medium">
                  Controllo consigliato: {f.recommendedCheck}
                </p>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* Segnali positivi */}
      {report.positiveSignals.length > 0 && (
        <SectionCard icon={Sparkles} title="Elementi positivi">
          <ul className="space-y-3">
            {report.positiveSignals.map((s) => (
              <li key={s.title} className="flex gap-3">
                <StatusBadge tone="green" label="Positivo" />
                <div>
                  <p className="text-sm font-medium text-[var(--color-navy-950)]">{s.title}</p>
                  <p className="text-sm text-[var(--color-gray-700)]">{s.explanation}</p>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* Informazioni mancanti */}
      <SectionCard icon={ListChecks} title="Informazioni mancanti">
        {report.missingInformation.length === 0 ? (
          <p className="text-sm text-[var(--color-gray-500)]">Nessuna informazione rilevante risulta mancante.</p>
        ) : (
          <ul className="space-y-3">
            {report.missingInformation.map((m) => (
              <li key={m.label} className="flex gap-3">
                <StatusBadge tone="amber" label="Da verificare" />
                <div>
                  <p className="text-sm font-medium text-[var(--color-navy-950)]">{m.label}</p>
                  <p className="text-sm text-[var(--color-gray-700)]">{m.whyItMatters}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* Analisi energetica */}
      <SectionCard icon={Flame} title="Analisi energetica">
        <p className="text-sm text-[var(--color-gray-900)]">
          <span className="font-medium">Classe dichiarata: </span>
          {report.energyAnalysis.declaredClass || "Non dichiarata"}
        </p>
        {report.energyAnalysis.whatTheClassMeans && (
          <p className="mt-2 text-sm text-[var(--color-gray-700)] leading-relaxed">
            {report.energyAnalysis.whatTheClassMeans}
          </p>
        )}
        <div className="mt-4 grid sm:grid-cols-2 gap-6">
          {report.energyAnalysis.elementsToCheck.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-gray-500)]">
                Elementi da controllare
              </p>
              <ul className="mt-2 space-y-1 text-sm text-[var(--color-gray-700)]">
                {report.energyAnalysis.elementsToCheck.map((e) => (
                  <li key={e}>· {e}</li>
                ))}
              </ul>
            </div>
          )}
          {report.energyAnalysis.questionsForSeller.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-gray-500)]">
                Domande da fare al venditore
              </p>
              <ul className="mt-2 space-y-1 text-sm text-[var(--color-gray-700)]">
                {report.energyAnalysis.questionsForSeller.map((e) => (
                  <li key={e}>· {e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {report.energyAnalysis.dataSource && (
          <p className="mt-4 text-xs text-[var(--color-gray-500)]">Fonte: {report.energyAnalysis.dataSource}</p>
        )}
      </SectionCard>

      {/* Costi */}
      <SectionCard icon={ReceiptText} title="Possibili costi aggiuntivi">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-[var(--color-gray-500)] border-b border-[var(--color-gray-200)]">
                <th className="py-2 pr-4">Voce</th>
                <th className="py-2 pr-4">Tipo</th>
                <th className="py-2 pr-4">Valore</th>
              </tr>
            </thead>
            <tbody>
              {report.possibleAdditionalCosts.map((c) => (
                <tr key={c.label} className="border-b border-[var(--color-gray-100)] last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-[var(--color-navy-950)]">{c.label}</td>
                  <td className="py-2.5 pr-4 text-[var(--color-gray-500)]">
                    {c.type === "dichiarato"
                      ? "Dichiarato"
                      : c.type === "calcolo"
                        ? "Calcolo"
                        : c.type === "stima"
                          ? "Stima"
                          : "Sconosciuto"}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--color-gray-700)]">{c.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Documenti da richiedere */}
      <SectionCard icon={FileText} title="Documenti da richiedere">
        <ul className="space-y-3">
          {report.documentsToRequest.map((d) => (
            <li key={d.name}>
              <p className="text-sm font-medium text-[var(--color-navy-950)]">{d.name}</p>
              <p className="text-sm text-[var(--color-gray-700)]">{d.reason}</p>
            </li>
          ))}
        </ul>
      </SectionCard>

      {/* Domande da fare */}
      <SectionCard icon={MessageCircleQuestion} title="Domande da fare all'agente o al proprietario">
        <ul className="space-y-2 list-disc list-inside text-sm text-[var(--color-gray-900)]">
          {report.questionsToAsk.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </SectionCard>

      {/* Verifiche professionali */}
      <SectionCard icon={Users} title="Verifiche professionali raccomandate">
        <ul className="space-y-3">
          {report.professionalChecks.map((p) => (
            <li key={p.professional}>
              <p className="text-sm font-medium text-[var(--color-navy-950)]">{p.professional}</p>
              <p className="text-sm text-[var(--color-gray-700)]">{p.reason}</p>
            </li>
          ))}
        </ul>
      </SectionCard>

      {/* Conclusione */}
      <SectionCard icon={ScrollText} title="Conclusione operativa">
        <p className="text-[var(--color-gray-900)] leading-relaxed">{report.finalAssessment}</p>
        {report.sources.length > 0 && (
          <p className="mt-4 text-xs text-[var(--color-gray-500)]">Fonti utilizzate: {report.sources.join("; ")}</p>
        )}
      </SectionCard>
    </div>
  );
}
