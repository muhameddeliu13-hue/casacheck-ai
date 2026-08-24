"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Circle } from "lucide-react";

export type StepStatus = "attesa" | "in_corso" | "completata" | "completata_parziale" | "errore";

export interface ProgressStep {
  id: string;
  label: string;
  status: StepStatus;
}

const STATUS_LABEL: Record<StepStatus, string> = {
  attesa: "In attesa",
  in_corso: "In corso…",
  completata: "Completata",
  completata_parziale: "Completata con informazioni mancanti",
  errore: "Errore recuperabile",
};

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "completata")
    return <Check className="h-4 w-4 text-[var(--color-status-green-fg)]" />;
  if (status === "completata_parziale")
    return <Check className="h-4 w-4 text-[var(--color-status-amber-fg)]" />;
  if (status === "errore") return <Circle className="h-4 w-4 text-[var(--color-status-red-fg)]" />;
  if (status === "in_corso")
    return <Loader2 className="h-4 w-4 text-[var(--color-navy-800)] animate-spin" />;
  return <Circle className="h-4 w-4 text-[var(--color-gray-300)]" />;
}

/**
 * Mostra l'avanzamento reale dell'elaborazione, non uno spinner generico.
 * Nota di trasparenza: l'analisi AI e il motore di regole vengono eseguiti
 * lato server in un'unica richiesta, quindi non possiamo mostrare
 * l'avanzamento granulare interno a quella fase (richiederebbe
 * un'architettura a eventi lato server, non presente in questa versione).
 * Per questo il passo "Analisi" mostra un tempo trascorso reale invece di
 * una percentuale finta.
 */
export function AnalysisProgress({ steps }: { steps: ProgressStep[] }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const isAnyStepRunning = steps.some((s) => s.status === "in_corso");

  useEffect(() => {
    if (!isAnyStepRunning) return;
    const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isAnyStepRunning]);

  return (
    <div className="app-card border border-[var(--color-gray-200)]/70 bg-white p-6 sm:p-8 max-w-lg mx-auto">
      <ul className="space-y-4">
        {steps.map((step) => (
          <li key={step.id} className="flex items-center gap-3">
            <span className="shrink-0">
              <StepIcon status={step.status} />
            </span>
            <div className="flex-1">
              <p
                className={`text-sm ${
                  step.status === "attesa"
                    ? "text-[var(--color-gray-500)]"
                    : "text-[var(--color-navy-950)] font-medium"
                }`}
              >
                {step.label}
              </p>
            </div>
            <span className="text-xs text-[var(--color-gray-500)]">
              {step.status === "in_corso" ? `${STATUS_LABEL[step.status]} ${elapsedSeconds}s` : STATUS_LABEL[step.status]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
