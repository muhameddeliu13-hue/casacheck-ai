import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-[var(--color-gray-200)] bg-[var(--color-paper)]/90 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <ShieldCheck className="h-6 w-6 text-[var(--color-navy-800)]" strokeWidth={1.75} />
          <span className="font-display text-lg font-semibold text-[var(--color-navy-950)] tracking-tight">
            CasaCheck <span className="text-[var(--color-navy-600)]">AI</span>
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/#come-funziona"
            className="hidden sm:inline text-sm text-[var(--color-gray-700)] hover:text-[var(--color-navy-900)] transition-colors"
          >
            Come funziona
          </Link>
          <Link
            href="/salvati"
            className="hidden sm:inline text-sm text-[var(--color-gray-700)] hover:text-[var(--color-navy-900)] transition-colors"
          >
            I miei report
          </Link>
          <Link
            href="/analizza"
            className="inline-flex items-center rounded-2xl bg-[var(--color-navy-900)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-navy-800)] hover:shadow-md hover:shadow-[var(--color-navy-900)]/20 transition-all"
          >
            Analizza un immobile
          </Link>
        </nav>
      </div>
    </header>
  );
}
