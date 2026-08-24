"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    // Registrato solo in produzione: in sviluppo interferirebbe con l'hot reload.
    if (process.env.NODE_ENV !== "production") return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Se la registrazione fallisce (es. browser non supportato), l'app
      // continua a funzionare normalmente come sito web non installabile.
    });
  }, []);

  return null;
}
