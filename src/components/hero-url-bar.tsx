"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Paperclip, Sparkles, Link2 } from "lucide-react";

const COMPATIBLE_EXAMPLES = ["Immobiliare.it", "Idealista", "Casa.it", "Subito.it", "siti di agenzie locali"];

export function HeroUrlBar() {
  const router = useRouter();
  const [url, setUrl] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = url.trim();
    router.push(trimmed ? `/analizza?url=${encodeURIComponent(trimmed)}` : "/analizza");
  }

  return (
    <div className="mt-9 max-w-xl">
      <form onSubmit={handleSubmit} className="app-card bg-white border border-[var(--color-gray-200)] p-2 flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 px-3">
          <Link2 className="h-4 w-4 shrink-0 text-[var(--color-gray-500)]" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Incolla il link dell'immobile…"
            aria-label="Link dell'annuncio immobiliare"
            className="w-full py-2.5 text-sm text-[var(--color-gray-900)] placeholder:text-[var(--color-gray-300)] focus-visible:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-navy-900)] px-5 py-2.5 text-sm text-white font-medium hover:bg-[var(--color-navy-800)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--color-navy-900)]/20 transition-all"
        >
          Analizza ora
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          onClick={() => router.push("/analizza")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
        >
          <Paperclip className="h-3.5 w-3.5" />
          Carica documenti o screenshot
        </button>
        <button
          onClick={() => router.push("/analizza?demo=1")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-navy-800)] hover:text-[var(--color-navy-950)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Prova con un annuncio demo
        </button>
      </div>

      <p className="mt-4 text-xs text-[var(--color-gray-500)] leading-relaxed">
        Funziona meglio con annunci di {COMPATIBLE_EXAMPLES.join(", ")} e portali simili. Alcuni siti bloccano
        la lettura automatica: in quel caso ti chiediamo di incollare il testo o caricare screenshot. Il testo
        e i file vengono usati solo per generare il tuo report e non restano archiviati (vedi{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-[var(--color-navy-800)]">
          informativa privacy
        </a>
        ).
      </p>
    </div>
  );
}
