import { redirect } from "next/navigation";

/**
 * Pagina di ricezione della condivisione (Web Share Target API).
 * Quando l'utente condivide un link da un'altra app/sito e sceglie
 * "CasaCheck AI" dal menu di condivisione di Android/Chrome, il sistema
 * apre questo URL con i parametri "titolo", "testo" e "url" (vedi
 * src/app/manifest.ts). Qui li inoltriamo alla pagina di analisi, che li
 * precompila.
 *
 * Non supportata su iOS/Safari (nessun browser iOS implementa ancora Web
 * Share Target): su quei dispositivi l'utente continua a usare il normale
 * copia-incolla del link nella pagina "Analizza".
 */
export default async function CondividiPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const get = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const sharedUrl = get("url") || "";
  const sharedText = get("testo") || get("text") || "";
  const sharedTitle = get("titolo") || get("title") || "";

  const query = new URLSearchParams();
  if (sharedUrl) query.set("url", sharedUrl);
  if (sharedText && !sharedUrl) query.set("testo", sharedText);
  if (sharedTitle) query.set("titolo", sharedTitle);

  redirect(`/analizza${query.toString() ? `?${query.toString()}` : ""}`);
}
