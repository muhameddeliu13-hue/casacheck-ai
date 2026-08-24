import Link from "next/link";
import {
  FileSearch,
  ScanSearch,
  ClipboardList,
  ArrowRight,
  Home,
  FileWarning,
  MessageCircleQuestion,
  Info,
  ShieldCheck,
  EyeOff,
  ScrollText,
} from "lucide-react";
import { Faq } from "@/components/faq";
import { HeroUrlBar } from "@/components/hero-url-bar";

const STEPS = [
  {
    icon: ClipboardList,
    title: "1. Incolla o importa l'annuncio",
    description:
      "Incolla il testo dell'annuncio oppure importalo automaticamente dal link, poi carica foto, screenshot o documenti PDF che hai a disposizione.",
  },
  {
    icon: ScanSearch,
    title: "2. Avvia l'analisi",
    description:
      "Un motore di regole e un'analisi AI esaminano il testo e i documenti alla ricerca di anomalie, clausole da verificare e dati mancanti.",
  },
  {
    icon: FileSearch,
    title: "3. Leggi il report",
    description:
      "Ricevi un report chiaro con punteggio, criticità, domande da fare all'agente e verifiche professionali consigliate.",
  },
];

const WHAT_IT_LOOKS_FOR = [
  "Situazione giuridica: nuda proprietà, usufrutto, vendita di quota, occupazione",
  "Conformità urbanistica e catastale, difformità, condoni e sanatorie",
  "Condizioni tecniche: impianti, infiltrazioni, umidità, problemi strutturali",
  "Efficienza energetica e classe dichiarata",
  "Spese condominiali, arretrati e lavori deliberati",
  "Costi aggiuntivi spesso poco evidenti negli annunci",
];

const WHY_TRUST = [
  {
    icon: ShieldCheck,
    title: "Nessun interesse a vendere",
    description:
      "Non siamo un'agenzia né un portale di annunci: non guadagniamo se un immobile viene venduto, quindi non abbiamo motivo di minimizzare le criticità che troviamo.",
  },
  {
    icon: EyeOff,
    title: "Nessun dato conservato per impostazione predefinita",
    description:
      "I file che carichi vengono usati solo per generare il tuo report e non restano archiviati sui nostri sistemi al termine dell'analisi.",
  },
  {
    icon: ScrollText,
    title: "Fonti sempre dichiarate",
    description:
      "Ogni dato e ogni segnalazione del report indica da dove proviene (testo dell'annuncio, un documento caricato o un campo che hai compilato), così puoi verificarlo tu stesso.",
  },
];

const FAQ_ITEMS = [
  {
    question: "CasaCheck AI sostituisce un notaio o un tecnico?",
    answer:
      "No. Il servizio offre un supporto informativo per aiutarti a capire cosa chiedere e cosa verificare, ma non sostituisce in alcun modo la consulenza di un notaio, di un tecnico abilitato, di un avvocato, di un perito o di un certificatore energetico. Le decisioni importanti vanno sempre prese con il loro supporto.",
  },
  {
    question: "Da dove vengono i dati usati nell'analisi?",
    answer:
      "Dal testo che incolli o importi dal link, dai campi del modulo che compili e dai file che carichi. Il pulsante \"Importa dal link\" legge il testo pubblico della pagina indicata e lo inserisce nel campo dell'annuncio perché tu lo riveda: non è un accesso a dati riservati, catasto, quotazioni ufficiali o registri pubblici, e se un dato non è presente in ciò che fornisci o confermi, il report lo segnala come non disponibile invece di inventarlo.",
  },
  {
    question: "Cosa succede alle foto e ai documenti che carico?",
    answer:
      "Vengono usati solo per generare l'analisi della richiesta in corso e non vengono conservati sui nostri sistemi dopo l'elaborazione. Ti consigliamo comunque di oscurare eventuali dati personali sensibili (documenti d'identità, codice fiscale) prima di caricarli.",
  },
  {
    question: "Perché il punteggio a volte è accompagnato da una bassa affidabilità?",
    answer:
      "Perché il punteggio riflette solo le informazioni disponibili. Un annuncio con pochi dettagli non può ricevere un giudizio molto affidabile: in quel caso il report te lo segnala esplicitamente, invece di darti un'impressione di precisione che non avrebbe basi solide.",
  },
  {
    question: "Posso usarlo per qualsiasi tipo di immobile in Italia?",
    answer:
      "Il servizio è pensato per il mercato immobiliare residenziale italiano ed è scritto interamente in italiano. Funziona meglio quando l'annuncio è dettagliato: più informazioni fornisci, più il report potrà essere utile e circostanziato.",
  },
  {
    question: "L'importazione dal link funziona con qualsiasi portale immobiliare?",
    answer:
      "Nella maggior parte dei casi legge correttamente il testo pubblico della pagina, ma alcuni siti caricano i contenuti tramite JavaScript o bloccano l'accesso automatico: in quei casi l'importazione potrebbe restituire un testo incompleto o non riuscire. Il testo importato va sempre rivisto e, se serve, integrato manualmente prima di avviare l'analisi.",
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--color-gray-200)]">
        <div className="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-24 sm:pt-28 sm:pb-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-navy-700)] border border-[var(--color-navy-700)]/30 rounded-full px-3 py-1">
              <Home className="h-3.5 w-3.5" /> Analisi indipendente, non un portale immobiliare
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[var(--color-navy-950)] mt-6 leading-[1.08] tracking-tight">
              Gli dai l&apos;annuncio. Noi troviamo ciò che manca.
            </h1>
            <p className="mt-6 text-lg text-[var(--color-gray-700)] leading-relaxed max-w-2xl">
              Incolla il link di un immobile: CasaCheck AI acquisisce automaticamente i dati principali, poi
              legge testo, foto e documenti come farebbe un occhio esperto e indipendente, segnalando
              anomalie, clausole da verificare e domande utili da porre prima di fare un&apos;offerta.
            </p>
            <HeroUrlBar />
          </div>
        </div>
      </section>

      {/* Cosa cerca */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-16">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
              Cosa cerchiamo, in concreto
            </h2>
            <p className="mt-4 text-[var(--color-gray-700)] leading-relaxed">
              L&apos;analisi combina regole basate su casistiche ricorrenti del mercato immobiliare italiano
              con un&apos;analisi AI del testo e dei documenti caricati. Ogni segnalazione indica da dove
              deriva e con quale livello di confidenza.
            </p>
          </div>
          <ul className="space-y-3">
            {WHAT_IT_LOOKS_FOR.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-[var(--color-gray-200)] bg-white px-4 py-3.5 transition-colors hover:border-[var(--color-navy-700)]/40 hover:bg-[var(--color-gray-50)]"
              >
                <FileWarning className="h-4 w-4 mt-0.5 shrink-0 text-[var(--color-navy-700)]" />
                <span className="text-sm text-[var(--color-gray-900)]">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Perché fidarsi */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20 border-t border-[var(--color-gray-200)]">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)] max-w-xl">
          Perché fidarti di CasaCheck AI
        </h2>
        <div className="mt-10 grid sm:grid-cols-3 gap-8">
          {WHY_TRUST.map((item) => (
            <div key={item.title} className="group">
              <div className="inline-flex items-center justify-center h-11 w-11 rounded-full bg-[var(--color-navy-950)] transition-transform group-hover:scale-105">
                <item.icon className="h-5 w-5 text-white" strokeWidth={1.75} />
              </div>
              <h3 className="mt-4 font-display text-lg font-medium text-[var(--color-navy-950)]">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--color-gray-700)] leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Come funziona */}
      <section id="come-funziona" className="border-y border-[var(--color-gray-200)] bg-[var(--color-navy-950)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">Come funziona</h2>
          <div className="mt-10 grid sm:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.title} className="group">
                <step.icon
                  className="h-6 w-6 text-[var(--color-status-amber-border)] transition-transform group-hover:-translate-y-0.5"
                  strokeWidth={1.5}
                />
                <h3 className="mt-4 font-display text-lg text-white font-medium">{step.title}</h3>
                <p className="mt-2 text-sm text-[var(--color-gray-300)] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <Link
              href="/analizza"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-[var(--color-navy-950)] font-medium hover:bg-[var(--color-gray-100)] hover:-translate-y-0.5 transition-all"
            >
              Analizza un immobile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 sm:px-8 py-16 sm:py-20">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-navy-950)]">
          Domande frequenti
        </h2>
        <div className="mt-8">
          <Faq items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Disclaimer */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
        <div className="flex gap-3 rounded-2xl border border-[var(--color-status-amber-border)] bg-[var(--color-status-amber-bg)] px-5 py-4 max-w-3xl">
          <Info className="h-5 w-5 shrink-0 text-[var(--color-status-amber-fg)]" />
          <p className="text-sm text-[var(--color-status-amber-fg)] leading-relaxed">
            CasaCheck AI offre un supporto informativo e non sostituisce notaio, tecnico, avvocato, perito o
            certificatore energetico. Usa il report come punto di partenza per fare le domande giuste, non
            come parere legale o tecnico definitivo.
          </p>
        </div>
        <div className="mt-6 flex items-center gap-2 text-sm text-[var(--color-gray-500)]">
          <MessageCircleQuestion className="h-4 w-4" />
          Non sai da dove partire? Puoi provare il servizio con un annuncio di esempio, senza configurare nulla.
        </div>
      </section>
    </div>
  );
}

