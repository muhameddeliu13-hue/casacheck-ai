"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { z } from "zod";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILES,
  MAX_FILE_SIZE_BYTES,
  PropertyInputSchema,
  type AnalysisResult,
  type PropertyInput,
  type PropertyPurpose,
} from "@/lib/schema";
import { DEMO_PROPERTY_INPUT, DEMO_ANALYSIS_RESULT } from "@/lib/demo-data";
import type { ExtractedListingData } from "@/lib/listing-data";
import { saveReport } from "@/lib/saved-reports";
import { buildShareUrl } from "@/lib/report-share";
import { AnalysisProgress, type ProgressStep } from "./analysis-progress";
import { ReportView } from "./report-view";
import {
  BookmarkPlus,
  Loader2,
  Paperclip,
  Sparkles,
  Trash2,
  TriangleAlert,
  X,
  Link2,
  Check,
  Share2,
  EyeOff,
} from "lucide-react";

const EMPTY_FORM: PropertyInput = {
  title: "",
  url: "",
  listingText: "",
  price: "",
  location: "",
  declaredSurface: "",
  condoFees: "",
  energyClass: "",
  purpose: "prima_casa",
  consentToFileAnalysis: false,
};

interface StagedFile {
  file: File;
  base64: string;
}

type ViewState = "form" | "loading" | "report" | "error";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? "");
    };
    reader.onerror = () => reject(new Error("Impossibile leggere il file."));
    reader.readAsDataURL(file);
  });
}

export function AnalizzaClient() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState<PropertyInput>(() => {
    const sharedUrl = searchParams.get("url") ?? "";
    const sharedTitle = searchParams.get("titolo") ?? "";
    const sharedText = searchParams.get("testo") ?? "";
    return {
      ...EMPTY_FORM,
      url: sharedUrl || EMPTY_FORM.url,
      title: sharedTitle || EMPTY_FORM.title,
      listingText: sharedText && !sharedUrl ? sharedText : EMPTY_FORM.listingText,
    };
  });
  const [files, setFiles] = useState<StagedFile[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>("form");
  const [report, setReport] = useState<AnalysisResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [isDemoLoaded, setIsDemoLoaded] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [importedFields, setImportedFields] = useState<string[]>([]);
  const [saveConfirmation, setSaveConfirmation] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareHideAddress, setShareHideAddress] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoImportTriggered = useRef(false);

  useEffect(() => {
    fetch("/api/stato")
      .then((res) => res.json())
      .then((data: { aiConfigured: boolean }) => setAiConfigured(data.aiConfigured))
      .catch(() => setAiConfigured(false));
  }, []);

  // Se la pagina è stata raggiunta tramite condivisione (Web Share Target,
  // vedi src/app/condividi/page.tsx) con un link, avvia automaticamente
  // l'importazione una sola volta.
  useEffect(() => {
    const sharedUrl = searchParams.get("url");
    if (sharedUrl && !autoImportTriggered.current) {
      autoImportTriggered.current = true;
      handleImportFromUrl(sharedUrl);
    }
    if (searchParams.get("demo") === "1") {
      loadDemoListing();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField<K extends keyof PropertyInput>(key: K, value: PropertyInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDemoLoaded(false);
  }

  function loadDemoListing() {
    setForm(DEMO_PROPERTY_INPUT);
    setFiles([]);
    setFieldErrors({});
    setIsDemoLoaded(true);
  }

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setFileError(null);

    const incoming = Array.from(fileList);
    if (files.length + incoming.length > MAX_FILES) {
      setFileError(`Puoi caricare al massimo ${MAX_FILES} file per analisi.`);
      return;
    }

    const staged: StagedFile[] = [];
    for (const file of incoming) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        setFileError(`"${file.name}" ha un formato non supportato. Sono ammessi immagini (JPEG, PNG, WEBP) e PDF.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`"${file.name}" supera i ${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB consentiti.`);
        continue;
      }
      const base64 = await fileToBase64(file);
      staged.push({ file, base64 });
    }
    setFiles((prev) => [...prev, ...staged]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleImportFromUrl(overrideUrl?: string) {
    setImportMessage(null);
    const urlCandidate = (overrideUrl ?? form.url ?? "").trim();
    const parsedUrl = z.string().url().safeParse(urlCandidate);
    if (!parsedUrl.success) {
      setImportMessage({ tone: "error", text: "Inserisci prima un link valido nel campo qui sopra." });
      return;
    }

    setIsImporting(true);
    try {
      const res = await fetch("/api/importa-annuncio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlCandidate }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        setImportMessage({
          tone: "error",
          text: result.message ?? "Non è stato possibile leggere la pagina. Incolla il testo manualmente.",
        });
        return;
      }

      const data = result.data as ExtractedListingData;
      const filled: string[] = [];

      setForm((prev) => {
        const next = { ...prev };
        if (!next.title && (data.title.value || result.status !== "bloccato")) {
          if (data.title.value) {
            next.title = data.title.value;
            filled.push("titolo");
          }
        }
        if (data.price.value) {
          next.price = `${data.price.value.toLocaleString("it-IT")} €`;
          filled.push("prezzo");
        }
        if (data.surfaceCommercial.value) {
          next.declaredSurface = `${data.surfaceCommercial.value} mq`;
          filled.push("superficie");
        }
        if (data.condoFees.value) {
          next.condoFees = `${data.condoFees.value.toLocaleString("it-IT")} €/mese`;
          filled.push("spese condominiali");
        }
        if (data.energyClass.value) {
          next.energyClass = data.energyClass.value;
          filled.push("classe energetica");
        }
        if (data.address.value || data.comuneProvincia.value) {
          next.location = (data.address.value || data.comuneProvincia.value) ?? next.location;
          filled.push("località");
        }
        const textParts = [data.description.value, data.rawText].filter(Boolean);
        if (textParts.length > 0) {
          next.listingText = (textParts.join("\n\n") || next.listingText).slice(0, 20000);
        }
        return next;
      });

      setImportedFields(filled);
      setIsDemoLoaded(false);

      const tone: "success" | "error" =
        result.status === "bloccato" || result.status === "errore" ? "error" : "success";
      setImportMessage({ tone, text: result.message });
    } catch {
      setImportMessage({ tone: "error", text: "Impossibile contattare il server. Incolla il testo manualmente." });
    } finally {
      setIsImporting(false);
    }
  }

  function resetAll() {
    setForm(EMPTY_FORM);
    setFiles([]);
    setFieldErrors({});
    setFileError(null);
    setReport(null);
    setApiError(null);
    setIsDemoLoaded(false);
    setView("form");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);

    const parsed = PropertyInputSchema.safeParse(form);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        errors[issue.path.join(".")] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    if (files.length > 0 && !form.consentToFileAnalysis) {
      setFieldErrors({ consentToFileAnalysis: "Conferma il consenso per poter analizzare i file caricati." });
      return;
    }
    setFieldErrors({});

    // Modalità demo: se l'esempio è stato caricato e l'AI non è configurata,
    // mostra direttamente il report demo precalcolato, senza chiamare il server.
    if (isDemoLoaded && aiConfigured === false) {
      setView("loading");
      setProgressSteps([
        { id: "preparazione", label: "Preparazione dei dati", status: "completata" },
        { id: "analisi", label: "Analisi (modalità demo)", status: "in_corso" },
        { id: "report", label: "Generazione del report", status: "attesa" },
      ]);
      setTimeout(() => {
        setProgressSteps((prev) => prev.map((s) => (s.id === "analisi" ? { ...s, status: "completata" } : s)));
        setProgressSteps((prev) => prev.map((s) => (s.id === "report" ? { ...s, status: "completata" } : s)));
        setReport(DEMO_ANALYSIS_RESULT);
        setView("report");
      }, 700);
      return;
    }

    if (aiConfigured === false) {
      setApiError(
        "L'analisi AI non è configurata su questo server. Prova la modalità demo con l'annuncio di esempio oppure configura ANTHROPIC_API_KEY."
      );
      setView("error");
      return;
    }

    setView("loading");
    setProgressSteps([
      { id: "preparazione", label: "Preparazione e validazione dei dati", status: "completata" },
      {
        id: "analisi",
        label:
          files.length > 0
            ? "Analisi con motore di regole e AI (testo, foto e documenti)"
            : "Analisi con motore di regole e AI (testo dell'annuncio)",
        status: "in_corso",
      },
      { id: "report", label: "Calcolo dei punteggi e generazione del report", status: "attesa" },
    ]);
    try {
      const res = await fetch("/api/analizza", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property: form,
          files: files.map((f) => ({
            name: f.file.name,
            mimeType: f.file.type,
            sizeBytes: f.file.size,
            base64: f.base64,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setProgressSteps((prev) => prev.map((s) => (s.id === "analisi" ? { ...s, status: "errore" } : s)));
        setApiError(data.message ?? "Si è verificato un errore durante l'analisi.");
        setView("error");
        return;
      }
      setProgressSteps((prev) => prev.map((s) => (s.id === "analisi" ? { ...s, status: "completata" } : s)));
      setProgressSteps((prev) => prev.map((s) => (s.id === "report" ? { ...s, status: "in_corso" } : s)));
      setReport(data.report as AnalysisResult);
      setProgressSteps((prev) => prev.map((s) => (s.id === "report" ? { ...s, status: "completata" } : s)));
      setView("report");
    } catch {
      setProgressSteps((prev) => prev.map((s) => (s.id === "analisi" ? { ...s, status: "errore" } : s)));
      setApiError("Impossibile contattare il server. Controlla la connessione e riprova.");
      setView("error");
    }
  }

  if (view === "report" && report) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
            Report dell&apos;analisi
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                saveReport(report, form.title);
                setSaveConfirmation(true);
                setTimeout(() => setSaveConfirmation(false), 2500);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
            >
              <BookmarkPlus className="h-4 w-4" />
              {saveConfirmation ? "Salvato!" : "Salva report"}
            </button>
            <button
              onClick={() => {
                setShareUrl(null);
                setShareCopied(false);
                setShareModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
            >
              <Share2 className="h-4 w-4" />
              Condividi
            </button>
            <Link
              href="/salvati"
              className="text-sm font-medium text-[var(--color-navy-800)] underline underline-offset-4 hover:text-[var(--color-navy-950)]"
            >
              I miei report
            </Link>
            <button
              onClick={resetAll}
              className="text-sm font-medium text-[var(--color-navy-800)] underline underline-offset-4 hover:text-[var(--color-navy-950)]"
            >
              Nuova analisi
            </button>
          </div>
        </div>
        <ReportView report={report} />

        {shareModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-modal-title"
          >
            <div className="app-card bg-white p-6 max-w-md w-full border border-[var(--color-gray-200)]">
              <h2 id="share-modal-title" className="font-display text-lg font-semibold text-[var(--color-navy-950)]">
                Condividi questo report
              </h2>
              <p className="mt-2 text-xs text-[var(--color-gray-500)] leading-relaxed">
                Il link contiene i dati del report codificati al suo interno: non c&apos;è un server che li
                conserva, quindi il link non è revocabile né protetto da PIN. Chi riceve il link vede solo
                l&apos;analisi, mai i tuoi documenti originali.
              </p>
              <label className="mt-4 flex items-start gap-2.5 text-sm text-[var(--color-gray-700)]">
                <input
                  type="checkbox"
                  checked={shareHideAddress}
                  onChange={(e) => {
                    setShareHideAddress(e.target.checked);
                    setShareUrl(null);
                  }}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-navy-800)]"
                />
                <span className="inline-flex items-center gap-1.5">
                  <EyeOff className="h-3.5 w-3.5" />
                  Nascondi indirizzo/località dal report condiviso (best-effort: rivedi il link prima di
                  inviarlo)
                </span>
              </label>

              {!shareUrl ? (
                <button
                  onClick={() => setShareUrl(buildShareUrl(report, shareHideAddress))}
                  className="mt-5 w-full rounded-2xl bg-[var(--color-navy-900)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-navy-800)] transition-colors"
                >
                  Genera link di condivisione
                </button>
              ) : (
                <div className="mt-5">
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={shareUrl}
                      className="flex-1 rounded-2xl border border-[var(--color-gray-300)] bg-[var(--color-gray-50)] px-3 py-2 text-xs text-[var(--color-gray-700)]"
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(shareUrl);
                        setShareCopied(true);
                        setTimeout(() => setShareCopied(false), 2000);
                      }}
                      className="shrink-0 rounded-2xl bg-[var(--color-navy-900)] px-3 py-2 text-xs font-medium text-white hover:bg-[var(--color-navy-800)] transition-colors"
                    >
                      {shareCopied ? "Copiato!" : "Copia"}
                    </button>
                  </div>
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <button
                      onClick={() => navigator.share?.({ title: "Report CasaCheck AI", url: shareUrl })}
                      className="mt-3 w-full rounded-2xl border border-[var(--color-gray-300)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-navy-900)] hover:bg-[var(--color-gray-50)] transition-colors"
                    >
                      Condividi da smartphone
                    </button>
                  )}
                </div>
              )}

              <button
                onClick={() => setShareModalOpen(false)}
                className="mt-4 w-full text-center text-sm text-[var(--color-gray-500)] hover:text-[var(--color-navy-950)]"
              >
                Chiudi
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === "loading") {
    return (
      <div className="py-10">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)] text-center mb-8">
          Analisi in corso
        </h1>
        <AnalysisProgress steps={progressSteps} />
        <p className="mt-6 text-center text-xs text-[var(--color-gray-500)]">
          Puoi restare su questa pagina: l&apos;interfaccia non si blocca durante l&apos;attesa.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
          Analizza un immobile
        </h1>
        <p className="mt-2 text-[var(--color-gray-700)]">
          Inserisci i dati dell&apos;annuncio: più dettagli fornisci, più affidabile sarà l&apos;analisi.
        </p>
        {aiConfigured === false && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-[var(--color-status-amber-border)] bg-[var(--color-status-amber-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-status-amber-fg)]">
            <TriangleAlert className="h-3.5 w-3.5" />
            Modalità demo: l&apos;analisi AI non è configurata su questo server. Usa l&apos;annuncio di esempio
            oppure configura ANTHROPIC_API_KEY.
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={loadDemoListing}
        className="mb-8 inline-flex items-center gap-2 rounded-2xl border border-[var(--color-navy-800)]/30 bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-navy-800)] hover:bg-[var(--color-gray-50)] transition-colors"
      >
        <Sparkles className="h-4 w-4" />
        Carica annuncio di esempio
      </button>

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <fieldset className="space-y-5">
          <legend className="sr-only">Dati dell&apos;annuncio</legend>

          <Field label="Titolo dell'annuncio" htmlFor="title" error={fieldErrors["title"]} required>
            <input
              id="title"
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              className={inputClass(Boolean(fieldErrors["title"]))}
              placeholder="Es. Bilocale in centro, ottime condizioni"
            />
          </Field>

          <Field label="Link dell'annuncio (facoltativo)" htmlFor="url" error={fieldErrors["url"]}>
            <div className="flex gap-2">
              <input
                id="url"
                type="text"
                value={form.url}
                onChange={(e) => {
                  updateField("url", e.target.value);
                  setImportMessage(null);
                  setImportedFields([]);
                }}
                className={inputClass(Boolean(fieldErrors["url"]))}
                placeholder="https://..."
              />
              <button
                type="button"
                onClick={() => handleImportFromUrl()}
                disabled={isImporting || !form.url}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl border border-[var(--color-navy-800)]/30 bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--color-navy-800)] hover:bg-[var(--color-gray-50)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {isImporting ? "Importo…" : "Importa dal link"}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--color-gray-500)]">
              &quot;Importa dal link&quot; legge il testo pubblico della pagina e lo inserisce qui sotto, ma
              l&apos;analisi si basa comunque sul testo che rivedi e confermi tu: alcuni siti potrebbero
              bloccare la lettura automatica o restituire contenuti incompleti.
            </p>
            {importMessage && (
              <p
                className={`mt-1.5 text-xs flex items-start gap-1.5 ${
                  importMessage.tone === "success"
                    ? "text-[var(--color-status-green-fg)]"
                    : "text-[var(--color-status-red-fg)]"
                }`}
              >
                {importMessage.tone === "success" ? (
                  <Check className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                ) : (
                  <TriangleAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                )}
                {importMessage.text}
              </p>
            )}
            {importedFields.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {importedFields.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center rounded-full bg-[var(--color-status-green-bg)] border border-[var(--color-status-green-border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-status-green-fg)]"
                  >
                    {f} importato — verifica prima di avviare l&apos;analisi
                  </span>
                ))}
              </div>
            )}
          </Field>

          <Field
            label="Testo completo dell'annuncio"
            htmlFor="listingText"
            error={fieldErrors["listingText"]}
            required
          >
            <textarea
              id="listingText"
              value={form.listingText}
              onChange={(e) => updateField("listingText", e.target.value)}
              rows={8}
              className={inputClass(Boolean(fieldErrors["listingText"]))}
              placeholder="Incolla qui il testo integrale dell'annuncio..."
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Prezzo richiesto" htmlFor="price" error={fieldErrors["price"]}>
              <input
                id="price"
                type="text"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                className={inputClass(Boolean(fieldErrors["price"]))}
                placeholder="Es. 180.000 €"
              />
            </Field>
            <Field label="Comune o località" htmlFor="location" error={fieldErrors["location"]} required>
              <input
                id="location"
                type="text"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                className={inputClass(Boolean(fieldErrors["location"]))}
                placeholder="Es. Bologna"
              />
            </Field>
            <Field label="Superficie dichiarata" htmlFor="declaredSurface" error={fieldErrors["declaredSurface"]}>
              <input
                id="declaredSurface"
                type="text"
                value={form.declaredSurface}
                onChange={(e) => updateField("declaredSurface", e.target.value)}
                className={inputClass(Boolean(fieldErrors["declaredSurface"]))}
                placeholder="Es. 75 mq"
              />
            </Field>
            <Field label="Spese condominiali" htmlFor="condoFees" error={fieldErrors["condoFees"]}>
              <input
                id="condoFees"
                type="text"
                value={form.condoFees}
                onChange={(e) => updateField("condoFees", e.target.value)}
                className={inputClass(Boolean(fieldErrors["condoFees"]))}
                placeholder="Es. 60 €/mese"
              />
            </Field>
            <Field label="Classe energetica (se conosciuta)" htmlFor="energyClass" error={fieldErrors["energyClass"]}>
              <input
                id="energyClass"
                type="text"
                value={form.energyClass}
                onChange={(e) => updateField("energyClass", e.target.value)}
                className={inputClass(Boolean(fieldErrors["energyClass"]))}
                placeholder="Es. D"
              />
            </Field>
            <Field label="Finalità" htmlFor="purpose" error={fieldErrors["purpose"]}>
              <select
                id="purpose"
                value={form.purpose}
                onChange={(e) => updateField("purpose", e.target.value as PropertyPurpose)}
                className={inputClass(false)}
              >
                <option value="prima_casa">Prima casa</option>
                <option value="seconda_casa">Seconda casa</option>
                <option value="investimento">Investimento</option>
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-[var(--color-navy-950)] mb-2">
            Foto, screenshot e documenti PDF
          </legend>
          <div className="rounded-2xl border border-dashed border-[var(--color-gray-300)] bg-[var(--color-gray-50)] p-5">
            <label
              htmlFor="fileUpload"
              className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[var(--color-gray-300)] px-4 py-2 text-sm font-medium text-[var(--color-navy-900)] cursor-pointer hover:bg-[var(--color-gray-100)]"
            >
              <Paperclip className="h-4 w-4" />
              Scegli file
            </label>
            <input
              id="fileUpload"
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="sr-only"
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <p className="mt-2 text-xs text-[var(--color-gray-500)]">
              Immagini (JPEG, PNG, WEBP) e PDF, fino a {MAX_FILES} file, max{" "}
              {Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB ciascuno. I file non vengono conservati dopo
              l&apos;analisi.
            </p>
            {fileError && <p className="mt-2 text-sm text-[var(--color-status-red-fg)]">{fileError}</p>}

            {files.length > 0 && (
              <ul className="mt-4 space-y-2">
                {files.map((f, i) => (
                  <li
                    key={`${f.file.name}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-[var(--color-gray-200)] px-3 py-2 text-sm"
                  >
                    <span className="truncate text-[var(--color-gray-900)]">{f.file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label={`Rimuovi ${f.file.name}`}
                      className="text-[var(--color-gray-500)] hover:text-[var(--color-status-red-fg)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <label className="mt-4 flex items-start gap-2.5 text-sm text-[var(--color-gray-700)]">
              <input
                type="checkbox"
                checked={form.consentToFileAnalysis}
                onChange={(e) => updateField("consentToFileAnalysis", e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--color-navy-800)]"
              />
              Acconsento esplicitamente all&apos;analisi dei file caricati, secondo l&apos;
              <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--color-navy-900)]">
                informativa privacy
              </Link>
              . Ti consigliamo di oscurare dati personali sensibili (documenti d&apos;identità, codice fiscale)
              prima del caricamento.
            </label>
            {fieldErrors["consentToFileAnalysis"] && (
              <p className="mt-1 text-sm text-[var(--color-status-red-fg)]">
                {fieldErrors["consentToFileAnalysis"]}
              </p>
            )}
          </div>
        </fieldset>

        {view === "error" && apiError && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-status-red-border)] bg-[var(--color-status-red-bg)] px-4 py-3 text-sm text-[var(--color-status-red-fg)]">
            <TriangleAlert className="h-4 w-4 mt-0.5 shrink-0" />
            <p>{apiError}</p>
          </div>
        )}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--color-navy-900)] px-6 py-3.5 text-white font-medium hover:bg-[var(--color-navy-800)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--color-navy-900)]/20 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none transition-all"
          >
            Avvia analisi
          </button>
          {(form.title || form.listingText || files.length > 0) && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--color-gray-500)] hover:text-[var(--color-status-red-fg)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Svuota modulo
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function inputClass(hasError: boolean) {
  return [
    "w-full rounded-2xl border bg-white px-3.5 py-2.5 text-sm text-[var(--color-gray-900)]",
    "placeholder:text-[var(--color-gray-300)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-navy-700)]",
    hasError ? "border-[var(--color-status-red-fg)]" : "border-[var(--color-gray-300)]",
  ].join(" ");
}

function Field({
  label,
  htmlFor,
  error,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-[var(--color-navy-950)] mb-1.5">
        {label} {required && <span className="text-[var(--color-status-red-fg)]">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-[var(--color-status-red-fg)]">{error}</p>}
    </div>
  );
}
