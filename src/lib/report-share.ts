"use client";

import { AnalysisResultSchema, type AnalysisResult } from "./schema";

/**
 * Condivisione dei report SENZA backend/database: i dati del report vengono
 * codificati direttamente nel link (base64url del JSON). Questo ha dei limiti
 * dichiarati esplicitamente all'utente nell'interfaccia:
 * - il link non è revocabile (chi lo riceve ha i dati contenuti al suo
 *   interno, non un puntatore a un server da cui rimuoverli);
 * - non esiste scadenza né protezione con PIN reali, perché non c'è un
 *   server che possa applicarle;
 * - per link con moltissimi red flag/categorie l'URL può diventare lungo.
 *
 * Una versione con revoca, scadenza e PIN reali richiede un database lato
 * server (vedi README, sezione "Persistenza e condivisione lato server").
 */

const ADDRESS_LABEL_PATTERN = /indirizzo|localit[aà]|comune|zona|via\s/i;

export function redactAddressFromReport(report: AnalysisResult): AnalysisResult {
  return {
    ...report,
    extractedFacts: report.extractedFacts.filter((f) => !ADDRESS_LABEL_PATTERN.test(f.label)),
  };
}

export function encodeReportToShareToken(report: AnalysisResult): string {
  const json = JSON.stringify(report);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const base64 = btoa(binary);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShareToken(token: string): AnalysisResult | null {
  try {
    const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    const result = AnalysisResultSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function buildShareUrl(report: AnalysisResult, hideAddress: boolean): string {
  const finalReport = hideAddress ? redactAddressFromReport(report) : report;
  const token = encodeReportToShareToken(finalReport);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/report/condiviso?d=${token}`;
}
