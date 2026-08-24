import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <SearchX className="h-10 w-10 mx-auto text-[var(--color-gray-300)]" />
      <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
        Pagina non trovata
      </h1>
      <p className="mt-3 text-[var(--color-gray-700)]">
        L&apos;indirizzo che hai seguito non corrisponde a nessuna pagina di CasaCheck AI. Potrebbe essere stato
        scritto in modo errato o la pagina potrebbe essere stata rimossa.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[var(--color-navy-900)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-navy-800)] transition-colors"
      >
        Torna alla home
      </Link>
    </div>
  );
}
