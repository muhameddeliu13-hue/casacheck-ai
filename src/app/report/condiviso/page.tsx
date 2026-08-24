"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { decodeShareToken } from "@/lib/report-share";
import { ReportView } from "@/components/report-view";

function SharedReportContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("d");
  const report = token ? decodeShareToken(token) : null;

  if (!report) {
    return (
      <div className="mx-auto max-w-2xl px-5 sm:px-8 py-20 text-center">
        <AlertTriangle className="h-8 w-8 mx-auto text-[var(--color-status-amber-fg)]" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-[var(--color-navy-950)]">
          Link non valido o incompleto
        </h1>
        <p className="mt-2 text-[var(--color-gray-700)]">
          Questo link di condivisione non è leggibile: potrebbe essere stato copiato in modo incompleto o
          modificato.
        </p>
        <Link
          href="/analizza"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[var(--color-navy-900)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-navy-800)] transition-colors"
        >
          Vai ad analizzare un immobile
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-6 flex items-center gap-2 rounded-2xl border border-[var(--color-navy-700)]/20 bg-[var(--color-navy-700)]/5 px-4 py-2.5 text-sm text-[var(--color-navy-900)]">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        Stai visualizzando un report condiviso in sola lettura. I dati sono contenuti direttamente nel link:
        chi lo riceve non ha accesso ai tuoi documenti originali né al tuo account.
      </div>
      <ReportView report={report} />
    </div>
  );
}

export default function SharedReportPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-5 sm:px-8 py-20 text-center text-[var(--color-gray-500)]">Caricamento…</div>}>
      <SharedReportContent />
    </Suspense>
  );
}
