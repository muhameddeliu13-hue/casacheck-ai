import type { MetadataRoute } from "next";

/**
 * Manifest PWA. Include la configurazione di Web Share Target: sui browser e
 * sistemi operativi che la supportano (principalmente Android/Chrome), dopo
 * aver installato CasaCheck AI sulla schermata Home, l'app compare tra le
 * destinazioni disponibili quando l'utente usa "Condividi" da un altro sito
 * o app. Non è supportata su iOS/Safari: lì resta comunque disponibile il
 * flusso normale di copia-e-incolla del link nella pagina "Analizza".
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CasaCheck AI",
    short_name: "CasaCheck",
    description:
      "Scopri ciò che un annuncio immobiliare non ti dice: analisi indipendente prima di comprare casa in Italia.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fb",
    theme_color: "#2563eb",
    lang: "it",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    share_target: {
      action: "/condividi",
      method: "GET",
      params: {
        title: "titolo",
        text: "testo",
        url: "url",
      },
    },
  };
}
