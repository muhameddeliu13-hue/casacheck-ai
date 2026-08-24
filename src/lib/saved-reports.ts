"use client";

import type { AnalysisResult } from "./schema";

/**
 * I report salvati vivono esclusivamente nel localStorage del browser
 * dell'utente: non vengono mai inviati o conservati sui server di
 * CasaCheck AI, coerentemente con la scelta di non persistere i documenti
 * per impostazione predefinita.
 */

const STORAGE_KEY = "casacheck-ai:saved-reports:v1";
const MAX_SAVED_REPORTS = 20;

export interface SavedReport {
  id: string;
  title: string;
  savedAt: string; // ISO date
  report: AnalysisResult;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readAll(): SavedReport[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedReport[];
  } catch {
    return [];
  }
}

function writeAll(reports: SavedReport[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Storage pieno o non disponibile: falliamo silenziosamente, il salvataggio
    // è una funzionalità di comodo e non deve bloccare il resto dell'app.
  }
}

export function listSavedReports(): SavedReport[] {
  return readAll().sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
}

export function getSavedReport(id: string): SavedReport | undefined {
  return readAll().find((r) => r.id === id);
}

export function saveReport(report: AnalysisResult, title: string): SavedReport {
  const all = readAll();
  const entry: SavedReport = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: title.trim() || "Analisi senza titolo",
    savedAt: new Date().toISOString(),
    report,
  };
  const next = [entry, ...all].slice(0, MAX_SAVED_REPORTS);
  writeAll(next);
  return entry;
}

export function deleteSavedReport(id: string): void {
  writeAll(readAll().filter((r) => r.id !== id));
}
