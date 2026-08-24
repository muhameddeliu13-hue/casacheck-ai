"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "casacheck-ai:install-hint-dismissed";

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // Safari iOS non supporta l'evento matchMedia standard per lo standalone su tutte le versioni
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Banner discreto per suggerire l'installazione come PWA.
 * Su Android/Chrome intercetta l'evento nativo "beforeinstallprompt" e apre
 * il prompt di sistema. Su iOS/Safari, che non espone quell'evento, mostra
 * le istruzioni manuali (Condividi → Aggiungi alla schermata Home), come
 * fallback dichiarato esplicitamente per le piattaforme non supportate.
 */
export function InstallHint() {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios] = useState(() => isIos());

  useEffect(() => {
    if (isStandalone()) return;
    if (typeof window !== "undefined" && window.localStorage.getItem(DISMISS_KEY) === "1") return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Su iOS non esiste l'evento beforeinstallprompt: mostriamo comunque
    // le istruzioni manuali dopo un breve ritardo, per non essere invadenti.
    let iosTimer: ReturnType<typeof setTimeout> | undefined;
    if (isIos()) {
      iosTimer = setTimeout(() => setVisible(true), 4000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  function dismiss() {
    setVisible(false);
    window.localStorage.setItem(DISMISS_KEY, "1");
  }

  async function handleInstallClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    }
    dismiss();
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-40 app-card bg-[var(--color-navy-950)] text-white p-4 flex items-start gap-3">
      <Download className="h-5 w-5 shrink-0 text-[var(--color-status-amber-border)]" />
      <div className="flex-1">
        <p className="text-sm font-medium">Aggiungi CasaCheck alla schermata Home</p>
        {ios ? (
          <p className="mt-1 text-xs text-[var(--color-gray-300)]">
            Tocca l&apos;icona Condividi di Safari, poi &quot;Aggiungi a Home&quot;.
          </p>
        ) : (
          <button
            onClick={handleInstallClick}
            className="mt-2 rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-navy-950)] hover:bg-[var(--color-gray-100)] transition-colors"
          >
            Installa l&apos;app
          </button>
        )}
      </div>
      <button onClick={dismiss} aria-label="Chiudi suggerimento" className="text-[var(--color-gray-300)] hover:text-white">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
