import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-gray-200)] bg-[var(--color-navy-950)] text-[var(--color-gray-300)]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 space-y-4">
        <p className="font-display text-white text-base">CasaCheck AI</p>
        <p className="text-sm leading-relaxed max-w-3xl text-[var(--color-gray-300)]">
          CasaCheck AI offre un servizio di supporto informativo basato su intelligenza artificiale e non
          sostituisce la consulenza di un notaio, un tecnico abilitato, un avvocato, un perito o un
          certificatore energetico. Le informazioni fornite non costituiscono perizia tecnica, consulenza
          legale, fiscale o professionale di alcun tipo. Prima di procedere a qualsiasi acquisto immobiliare,
          rivolgiti sempre ai professionisti competenti.
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/privacy" className="text-[var(--color-gray-300)] hover:text-white underline underline-offset-2">
            Privacy e trattamento dei dati
          </Link>
          <Link href="/analizza" className="text-[var(--color-gray-300)] hover:text-white underline underline-offset-2">
            Analizza un immobile
          </Link>
          <Link href="/salvati" className="text-[var(--color-gray-300)] hover:text-white underline underline-offset-2">
            I miei report
          </Link>
        </nav>
        <p className="text-xs text-[var(--color-gray-500)]">
          © {new Date().getFullYear()} CasaCheck AI — Progetto MVP dimostrativo.
        </p>
      </div>
    </footer>
  );
}
