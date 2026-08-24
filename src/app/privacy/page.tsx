import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy — CasaCheck AI",
  description:
    "Informativa sul trattamento dei dati personali di CasaCheck AI ai sensi del Regolamento (UE) 2016/679 (GDPR).",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-semibold text-[var(--color-navy-950)]">{title}</h2>
      <div className="mt-3 space-y-3 text-sm text-[var(--color-gray-700)] leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="flex items-center gap-2 text-[var(--color-navy-700)]">
        <ShieldCheck className="h-5 w-5" />
        <span className="text-sm font-medium uppercase tracking-wide">Informativa privacy</span>
      </div>
      <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[var(--color-navy-950)]">
        Come trattiamo i tuoi dati
      </h1>
      <p className="mt-3 text-sm text-[var(--color-gray-500)]">
        Ultimo aggiornamento: informativa predisposta ai sensi degli articoli 13 e 14 del Regolamento (UE)
        2016/679 (&quot;GDPR&quot;).
      </p>

      <Section title="1. Titolare del trattamento">
        <p>
          Il titolare del trattamento dei dati raccolti tramite CasaCheck AI è il gestore del sito indicato nei
          contatti pubblicati sul sito stesso.{" "}
          <strong>
            Prima di pubblicare il servizio, sostituisci questo paragrafo con la ragione sociale, l&apos;indirizzo
            e un contatto email reale del titolare
          </strong>{" "}
          (persona fisica, associazione o società che gestisce CasaCheck AI): questa informativa da sola non è
          sufficiente a rendere il sito conforme se questi dati non vengono compilati.
        </p>
      </Section>

      <Section title="2. Quali dati trattiamo e perché">
        <p>
          CasaCheck AI è stato progettato per trattare il minimo indispensabile di dati personali (principio di
          minimizzazione, art. 5 GDPR):
        </p>
        <ul className="list-disc list-inside space-y-1.5">
          <li>
            <strong>Testo dell&apos;annuncio, link e file caricati (foto, screenshot, PDF)</strong> — trattati
            per generare il report richiesto. Non vengono salvati sui nostri server dopo la risposta: sono
            inviati al provider AI (vedi sezione 5) solo per la durata della richiesta e non sono conservati in
            un database. Base giuridica: esecuzione di una richiesta dell&apos;interessato prima della
            conclusione di un contratto (art. 6.1.b GDPR) e consenso esplicito richiesto in fase di upload per
            l&apos;analisi dei file (art. 6.1.a GDPR).
          </li>
          <li>
            <strong>Indirizzo IP</strong> — usato in modo transitorio e solo in memoria (non scritto su disco né
            in un database) per applicare un limite al numero di richieste (rate limiting) ed evitare abusi del
            servizio. Base giuridica: legittimo interesse a garantire la sicurezza e la disponibilità del
            servizio (art. 6.1.f GDPR).
          </li>
          <li>
            <strong>Report salvati e cronologia (&quot;I miei report&quot;)</strong> — se scegli di salvare un
            report, i dati restano esclusivamente nel <code>localStorage</code> del tuo browser: non vengono mai
            trasmessi né conservati sui nostri server. Puoi cancellarli in qualsiasi momento dal pulsante
            &quot;Elimina&quot; nella pagina &quot;I miei report&quot;, oppure svuotando i dati del sito dalle
            impostazioni del browser.
          </li>
          <li>
            <strong>Link di condivisione dei report</strong> — se generi un link di condivisione, i dati del
            report vengono codificati direttamente nel link (non su un server): chiunque riceva quel link può
            leggerne il contenuto. Non generare né inviare link di report che contengono dati personali che non
            vuoi rendere disponibili a chi lo riceve; usa l&apos;opzione &quot;nascondi indirizzo&quot; quando
            disponibile.
          </li>
        </ul>
      </Section>

      <Section title="3. Nessuna profilazione, nessun tracciamento pubblicitario">
        <p>
          CasaCheck AI non utilizza cookie di profilazione, pixel pubblicitari o strumenti di analisi che
          tracciano il comportamento tra siti diversi. Non vengono venduti né condivisi dati con soggetti terzi a
          scopo di marketing.
        </p>
      </Section>

      <Section title="4. Conservazione dei dati">
        <ul className="list-disc list-inside space-y-1.5">
          <li>Testo, file e dati inviati per l&apos;analisi: non conservati dopo la generazione del report.</li>
          <li>Log applicativi: non includono mai il contenuto integrale di annunci o documenti caricati.</li>
          <li>
            Report salvati e cronologia: restano sul dispositivo dell&apos;utente finché non li elimina
            manualmente; non hanno una scadenza imposta dal servizio.
          </li>
        </ul>
      </Section>

      <Section title="5. Fornitori terzi (responsabili del trattamento)">
        <p>
          Per generare l&apos;analisi, il testo dell&apos;annuncio e gli eventuali file caricati vengono inviati
          a <strong>Anthropic PBC</strong>, fornitore del modello di intelligenza artificiale utilizzato
          (Claude), che agisce come responsabile del trattamento per questa finalità specifica. Anthropic ha sede
          negli Stati Uniti: il trasferimento di dati verso un paese extra-UE è disciplinato dalle garanzie
          previste dal fornitore (tipicamente clausole contrattuali standard approvate dalla Commissione
          Europea). Ti invitiamo a consultare l&apos;informativa privacy di Anthropic per maggiori dettagli:{" "}
          <a
            href="https://www.anthropic.com/legal/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-navy-800)] underline underline-offset-2"
          >
            anthropic.com/legal/privacy
          </a>
          .
        </p>
        <p>
          Se l&apos;importazione automatica dal link è utilizzata, la pagina pubblica indicata viene richiesta
          dal nostro server (non dal tuo browser): l&apos;operatore di quel sito può quindi ricevere una
          richiesta HTTP dal nostro server, non da un indirizzo IP riconducibile a te.
        </p>
      </Section>

      <Section title="6. I tuoi diritti">
        <p>In quanto interessato, hai diritto a (artt. 15-22 GDPR):</p>
        <ul className="list-disc list-inside space-y-1.5">
          <li>accedere ai dati personali che ti riguardano;</li>
          <li>ottenerne la rettifica o la cancellazione;</li>
          <li>ottenere la limitazione del trattamento;</li>
          <li>opporti al trattamento basato sul legittimo interesse;</li>
          <li>ricevere i tuoi dati in un formato strutturato (portabilità), ove applicabile;</li>
          <li>revocare in qualsiasi momento un consenso prestato, senza pregiudicare la liceità del trattamento già effettuato;</li>
          <li>proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).</li>
        </ul>
        <p>
          Poiché la maggior parte dei dati (report salvati, preferenze) risiede solo nel tuo browser, puoi
          esercitare autonomamente il diritto alla cancellazione eliminando i singoli report dalla pagina
          &quot;I miei report&quot; o cancellando i dati del sito dalle impostazioni del browser. Per richieste
          relative a dati trattati lato server (es. log applicativi), contatta il titolare ai recapiti indicati
          nella sezione 1.
        </p>
      </Section>

      <Section title="7. Sicurezza">
        <p>
          Adottiamo misure tecniche proporzionate: validazione e sanitizzazione degli input, limiti di
          dimensione e tipo dei file caricati, protezione contro richieste verso indirizzi interni (SSRF) nella
          funzione di importazione dal link, limitazione del numero di richieste per indirizzo IP, trasmissione
          delle chiavi API esclusivamente lato server. Nessun sistema è invulnerabile al 100%: se individui una
          falla di sicurezza, segnalacela ai recapiti indicati nella sezione 1.
        </p>
      </Section>

      <Section title="8. Minori">
        <p>
          Il servizio non è rivolto a minori di 16 anni e non raccoglie consapevolmente dati di minori.
        </p>
      </Section>

      <Section title="9. Modifiche a questa informativa">
        <p>
          Questa informativa può essere aggiornata per riflettere modifiche al servizio o alla normativa
          applicabile. La versione più recente è sempre disponibile a questo indirizzo.
        </p>
      </Section>

      <div className="mt-12 rounded-2xl border border-[var(--color-status-amber-border)] bg-[var(--color-status-amber-bg)] p-5 text-sm text-[var(--color-status-amber-fg)]">
        Questa pagina è un modello predisposto in buona fede sulla base delle funzionalità realmente
        implementate nel codice, ma non costituisce consulenza legale. Prima della pubblicazione pubblica del
        servizio, fai rivedere questa informativa da un professionista legale, in particolare per completare i
        dati del titolare (sezione 1) e verificare gli obblighi specifici del tuo caso (es. registro dei
        trattamenti, nomina di un DPO se applicabile).
      </div>

      <p className="mt-8 text-sm">
        <Link href="/" className="text-[var(--color-navy-800)] underline underline-offset-2">
          ← Torna alla home
        </Link>
      </p>
    </div>
  );
}
