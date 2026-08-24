"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Flame,
  Scale,
  Trash2,
} from "lucide-react";
import type { SavedReport } from "@/lib/saved-reports";
import { deleteSavedReport, listSavedReports } from "@/lib/saved-reports";
import { CATEGORY_LABELS } from "@/lib/categories";
import { ReportView } from "./report-view";
import { ScoreGauge } from "./score-gauge";

type Mode = "list" | "detail" | "compare";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

function countBySeverity(report: SavedReport["report"], severities: string[]): number {
  return report.redFlags.filter((f) => severities.includes(f.severity)).length;
}

export function SavedReportsClient() {
  const [reports, setReports] = useState<SavedReport[]>(() => listSavedReports());
  const [mode, setMode] = useState<Mode>("list");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openReportId, setOpenReportId] = useState<string | null>(null);

  function refresh() {
    setReports(listSavedReports());
  }

  function toggleSelection(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  function handleDelete(id: string) {
    deleteSavedReport(id);
    refresh();
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    if (openReportId === id) {
      setOpenReportId(null);
      setMode("list");
    }
  }

  if (mode === "detail" && openReportId) {
    const saved = reports.find((r) => r.id === openReportId);
    if (!saved) {
      setMode("list");
      return null;
    }
    return (
      <div>
        <button
          onClick={() => {
            setMode("list");
            setOpenReportId(null);
          }}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna ai report salvati
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)] mb-8">
          {saved.title}
        </h1>
        <ReportView report={saved.report} />
      </div>
    );
  }

  if (mode === "compare" && selectedIds.length === 2) {
    const [a, b] = selectedIds.map((id) => reports.find((r) => r.id === id)!).filter(Boolean);
    if (!a || !b) {
      setMode("list");
      return null;
    }
    return (
      <div>
        <button
          onClick={() => setMode("list")}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna ai report salvati
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)] mb-8">
          Confronto tra due report
        </h1>
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          {[a, b].map((saved) => (
            <div key={saved.id} className="app-card border border-[var(--color-gray-200)]/70 bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[var(--color-navy-950)] truncate">
                {saved.title}
              </h2>
              <p className="text-xs text-[var(--color-gray-500)] mt-1">Salvato il {formatDate(saved.savedAt)}</p>
              <div className="mt-4">
                <ScoreGauge score={saved.report.overallScore} label="Punteggio complessivo" size="sm" />
              </div>
            </div>
          ))}
        </div>

        <div className="app-card border border-[var(--color-gray-200)]/70 bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-[var(--color-gray-500)] border-b border-[var(--color-gray-200)]">
                <th className="py-3 px-5">Indicatore</th>
                <th className="py-3 px-5">{a.title}</th>
                <th className="py-3 px-5">{b.title}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--color-gray-100)]">
                <td className="py-3 px-5 font-medium text-[var(--color-navy-950)]">Punteggio complessivo</td>
                <td className="py-3 px-5">{a.report.overallScore}/100</td>
                <td className="py-3 px-5">{b.report.overallScore}/100</td>
              </tr>
              <tr className="border-b border-[var(--color-gray-100)]">
                <td className="py-3 px-5 font-medium text-[var(--color-navy-950)]">Completezza dei dati</td>
                <td className="py-3 px-5">{a.report.dataCompleteness}%</td>
                <td className="py-3 px-5">{b.report.dataCompleteness}%</td>
              </tr>
              <tr className="border-b border-[var(--color-gray-100)]">
                <td className="py-3 px-5 font-medium text-[var(--color-navy-950)]">Anomalie critiche/alte</td>
                <td className="py-3 px-5">{countBySeverity(a.report, ["critica", "alta"])}</td>
                <td className="py-3 px-5">{countBySeverity(b.report, ["critica", "alta"])}</td>
              </tr>
              <tr className="border-b border-[var(--color-gray-100)]">
                <td className="py-3 px-5 font-medium text-[var(--color-navy-950)]">Totale anomalie</td>
                <td className="py-3 px-5">{a.report.redFlags.length}</td>
                <td className="py-3 px-5">{b.report.redFlags.length}</td>
              </tr>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                const catA = a.report.categoryScores.find((c) => c.category === key);
                const catB = b.report.categoryScores.find((c) => c.category === key);
                return (
                  <tr key={key} className="border-b border-[var(--color-gray-100)] last:border-0">
                    <td className="py-3 px-5 text-[var(--color-gray-700)]">{label}</td>
                    <td className="py-3 px-5">{catA ? `${catA.score}/100` : "—"}</td>
                    <td className="py-3 px-5">{catB ? `${catB.score}/100` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
        I miei report
      </h1>
      <p className="mt-2 text-[var(--color-gray-700)]">
        I report che salvi restano solo su questo browser: non vengono inviati né conservati sui server di
        CasaCheck AI.
      </p>

      {reports.length === 0 ? (
        <div className="app-card mt-8 border border-dashed border-[var(--color-gray-300)] bg-white p-10 text-center">
          <Bookmark className="h-6 w-6 mx-auto text-[var(--color-gray-300)]" />
          <p className="mt-3 text-sm text-[var(--color-gray-500)]">
            Non hai ancora salvato nessun report. Dopo un&apos;analisi, usa il pulsante &quot;Salva
            report&quot; per ritrovarlo qui.
          </p>
          <Link
            href="/analizza"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
          >
            Vai ad analizzare un immobile →
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--color-gray-500)]">
              Seleziona due report per confrontarli ({selectedIds.length}/2)
            </p>
            <button
              onClick={() => setMode("compare")}
              disabled={selectedIds.length !== 2}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[var(--color-navy-900)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-navy-800)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Scale className="h-4 w-4" />
              Confronta selezionati
            </button>
          </div>

          <ul className="mt-4 space-y-4">
            {reports.map((saved) => (
              <li
                key={saved.id}
                className="app-card border border-[var(--color-gray-200)]/70 bg-white p-5 flex flex-wrap items-center gap-5"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(saved.id)}
                  onChange={() => toggleSelection(saved.id)}
                  className="h-4 w-4 accent-[var(--color-navy-800)]"
                  aria-label={`Seleziona ${saved.title} per il confronto`}
                />
                <ScoreGauge score={saved.report.overallScore} label="Punteggio" size="sm" />
                <div className="flex-1 min-w-[180px]">
                  <p className="font-medium text-[var(--color-navy-950)] truncate">{saved.title}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-[var(--color-gray-500)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(saved.savedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3 w-3" />
                      {saved.report.redFlags.length} anomalie
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setOpenReportId(saved.id);
                      setMode("detail");
                    }}
                    className="text-sm font-medium text-[var(--color-navy-800)] underline underline-offset-4 hover:text-[var(--color-navy-950)]"
                  >
                    Apri
                  </button>
                  <button
                    onClick={() => handleDelete(saved.id)}
                    aria-label={`Elimina ${saved.title}`}
                    className="text-[var(--color-gray-500)] hover:text-[var(--color-status-red-fg)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
