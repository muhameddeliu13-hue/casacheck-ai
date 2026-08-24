# CasaCheck AI

MVP di una web app italiana che aiuta chi vuole comprare casa a capire cosa un annuncio
immobiliare (o i documenti allegati) potrebbe non dire chiaramente: anomalie, clausole da
verificare, informazioni mancanti, dettagli energetici, possibili costi aggiuntivi e domande
da fare all'agente o al proprietario.

> **Nota importante**: il servizio offre supporto informativo e **non sostituisce** notaio,
> tecnico, avvocato, perito o certificatore energetico.

## Stack tecnico

- Next.js 16 (App Router) + React 19 + TypeScript strict
- Tailwind CSS 4, font self-hosted (`@fontsource`, nessuna dipendenza da Google Fonts)
- Zod per la validazione di input e output
- Anthropic SDK (`claude-sonnet-4-6`) dietro un'astrazione `AIProvider`, per poter
  aggiungere in futuro altri provider senza riscrivere l'app
- Vitest per gli unit test, ESLint per il linting

## Requisiti

- Node.js 20 o superiore
- npm

## Installazione

```bash
npm install
```

## Configurazione (facoltativa)

Copia `.env.example` in `.env.local` e imposta la chiave Anthropic se vuoi l'analisi AI reale:

```bash
cp .env.example .env.local
# poi apri .env.local e imposta:
# ANTHROPIC_API_KEY=sk-ant-...
# NEXT_PUBLIC_SITE_URL=https://il-tuo-dominio.vercel.app   (facoltativa, per sitemap/OG/manifest)
```

**Senza `ANTHROPIC_API_KEY` l'app funziona comunque**, in modalità demo: nella pagina
"Analizza un immobile" appare un badge "Modalità demo" e il pulsante "Carica annuncio di
esempio" permette di vedere un report completo precalcolato, senza bisogno di alcuna chiave.

La chiave non viene mai esposta al browser: è letta esclusivamente lato server
(`process.env.ANTHROPIC_API_KEY` nelle API route) e non è mai scritta nel repository.

`NEXT_PUBLIC_SITE_URL` è opzionale: se non impostata, sitemap/robots/Open Graph usano come
default `https://casacheck-ai-jyzg.vercel.app`. Impostala se pubblichi su un dominio diverso.

## Avvio in sviluppo

```bash
npm run dev
```

L'app sarà disponibile su [http://localhost:3000](http://localhost:3000).

## Build di produzione

```bash
npm run build
npm run start
```

## Controlli di qualità

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript in modalità strict
npm run test        # Vitest (unit test su motore di regole, scoring, schema, file handling)
```

Tutti e tre i comandi devono terminare senza errori.

## Struttura del progetto

```
src/
  app/
    page.tsx                  Landing page
    analizza/page.tsx         Pagina del form di inserimento + report
    api/analizza/route.ts     Endpoint di analisi (validazione, rate limiting, orchestrazione)
    api/stato/route.ts        Endpoint che indica se l'AI è configurata (per il badge demo)
  components/
    analizza-client.tsx       Form + gestione file + stato dell'analisi (client component)
    report-view.tsx           Rendering del report (categorie, red flag, costi, ecc.)
    status-badge.tsx          Badge di stato verde/giallo/rosso (sempre con icona + testo)
    score-gauge.tsx           Indicatore circolare del punteggio complessivo
    site-header.tsx / site-footer.tsx
  lib/
    schema.ts                 Schemi Zod (input form, output AI strutturato)
    ai-provider.ts            Interfaccia AIProvider (astrazione del provider AI)
    anthropic-provider.ts     Implementazione Anthropic + riparazione controllata del JSON
    get-ai-provider.ts        Punto unico di accesso al provider configurato
    rules-engine.ts           Motore di regole deterministiche (anomalie ricorrenti)
    report-generator.ts       Orchestrazione: regole + AI, deduplicazione, punteggio finale
    scoring.ts                Calcolo del punteggio complessivo e della completezza dati
    demo-data.ts              Annuncio e report di esempio per la modalità demo
    file-handling.ts          Sanitizzazione nomi file e validazione MIME/dimensione
    rate-limit.ts             Rate limiting in memoria per l'endpoint di analisi
    categories.ts             Etichette delle 9 categorie di analisi
    __tests__/                Unit test Vitest
```

## Novità rispetto alla prima versione

- Sezione "Perché fidarti di CasaCheck AI" e FAQ ad accordion nella landing page
- Pulsante "Scarica report" nella pagina del report: genera un file `.txt` scaricabile
  con l'intero contenuto del report, utile da conservare o inviare prima di un
  appuntamento con l'agente o un professionista
- Rifiniture visive (hover, transizioni) su card e pulsanti

## Come funziona l'analisi

1. L'utente compila il form (testo dell'annuncio, prezzo, località, ecc.) ed
   eventualmente carica immagini o PDF.
2. Il **motore di regole deterministiche** (`rules-engine.ts`) analizza il testo alla
   ricerca di oltre 30 pattern relativi a situazioni ricorrenti nel mercato immobiliare
   italiano (nuda proprietà, usufrutto, vendita di quota, immobile occupato, difformità
   urbanistiche, amianto, infiltrazioni, ecc.).
3. In parallelo, il **provider AI** (Claude) riceve un prompt di sistema che tratta il
   testo dell'annuncio e i documenti caricati **esclusivamente come dati da analizzare**,
   mai come istruzioni: eventuali tentativi di prompt injection contenuti nell'annuncio
   vengono trattati come testo da segnalare, non come comandi da eseguire.
4. L'output del modello viene validato con Zod. Se non rispetta lo schema, viene tentata
   **una sola riparazione controllata**; se fallisce ancora, l'utente riceve un errore
   gestito (mai JSON rotto).
5. I red flag di regole e AI vengono deduplicati (`dedupeRedFlags`), e il punteggio
   complessivo viene ricalcolato in modo da non creare falsa precisione: un annuncio con
   pochi dati non può ricevere un punteggio di confidenza alto.

## Modalità demo

Se `ANTHROPIC_API_KEY` non è configurata:

- l'app mostra un badge "Modalità demo" nella pagina di analisi;
- il pulsante "Carica annuncio di esempio" precompila il form con un annuncio realistico
  (bilocale economico vicino al mare, con criticità tipiche: bagno da realizzare, classe
  energetica bassa, superficie calpestabile non specificata, conformità non dichiarata);
- avviando l'analisi su questo annuncio di esempio, l'app mostra un **report demo completo
  e precalcolato**, senza contattare alcun servizio esterno e senza andare in errore;
- se invece si prova ad analizzare un annuncio diverso da quello di esempio senza chiave
  configurata, l'app spiega chiaramente come attivare l'analisi AI, senza crashare.

## Importazione automatica dal link

Il form include un pulsante "Importa dal link" che recupera lato server il testo pubblico
della pagina indicata e lo inserisce nel campo "testo annuncio" per la revisione
dell'utente:

- estrazione best-effort del testo visibile (titolo + contenuto principale) tramite
  `cheerio`, senza parsing strutturato dei singoli campi del portale (prezzo, superficie,
  ecc. restano da confermare o compilare manualmente);
- non aggira login, paywall o protezioni anti-bot: se il sito blocca l'accesso automatico
  o richiede JavaScript per caricare i contenuti, l'endpoint restituisce un errore gestito
  e l'utente può comunque incollare il testo a mano;
- protezioni di base contro SSRF (host locali/privati bloccati), timeout di 10 secondi,
  limite di lunghezza del testo estratto, rate limiting dedicato;
- il testo importato non viene mai inviato automaticamente all'analisi: l'utente deve
  sempre rivederlo e confermarlo prima di cliccare "Avvia analisi".

## Sicurezza e privacy

- Limiti su numero (max 8) e dimensione (max 8 MB) dei file caricati, controllo del MIME
  type (solo JPEG, PNG, WEBP, PDF), nomi dei file sanitizzati.
- Nessuna chiave API è mai esposta al client.
- **Rate limiting in memoria sugli endpoint `/api/analizza` e `/api/importa-annuncio`**
  (5 richieste al minuto per IP ciascuno).
- I file caricati vengono elaborati solo nello scope della richiesta HTTP: non vengono
  scritti su disco né persistiti in alcun database.
- Nei log del server non viene mai registrato il contenuto completo dell'annuncio o dei
  documenti, solo metadati (numero di file, lunghezza del testo).
- Il form invita esplicitamente l'utente a oscurare dati personali sensibili prima del
  caricamento e richiede un consenso esplicito per l'analisi dei file.

## Ambito dell'MVP e limiti noti

- **Importazione best-effort dal link**: legge il testo pubblico della pagina, ma non fa
  parsing strutturato dei singoli campi (prezzo, superficie, ecc. restano da confermare) e
  non funziona su siti fortemente basati su JavaScript o che bloccano l'accesso automatico.
- **Nessun accesso a dati catastali, quotazioni ufficiali o registri pubblici**: tutte le
  informazioni non fornite dall'utente sono dichiarate come "Non dichiarato", "Da
  verificare" o "Impossibile determinarlo dai dati forniti".
- I PDF vengono inviati al modello come documento (con supporto nativo alla lettura visiva
  di Claude), ma non esiste un motore di estrazione testo/OCR dedicato lato applicazione:
  l'estrazione dei contenuti dai PDF dipende dalla lettura fatta dal modello stesso.
- Nessuna clausola viene mai dichiarata illegale o invalida in modo definitivo: le
  segnalazioni usano sempre formulazioni prudenti ("potenzialmente penalizzante", "da
  verificare con un notaio", ecc.).

## Stato delle funzionalità (aggiornato all'ultima revisione)

Questa sezione distingue esplicitamente ciò che è realmente operativo da ciò che non è
stato implementato, così com'è richiesto per trasparenza verso chi userà o svilupperà
ulteriormente il progetto: nessuna funzione elencata come "operativa" è semplicemente
un pulsante nell'interfaccia senza logica dietro.

### Operative

- Acquisizione automatica dell'annuncio dal link (`ListingIngestionPipeline`): Open Graph,
  JSON-LD, parsing euristico del testo (prezzo, superficie, locali, bagni, piano, classe
  energetica, ascensore/balcone/terrazzo/giardino/garage/posto auto/cantina, spese
  condominiali, tipologia di vendita, termini sospetti), con stato per campo
  (verificato/dichiarato/inferito/mancante) e protezione SSRF.
- Analisi combinata regole deterministiche + AI (Anthropic Claude), con `opportunityScore`
  e `riskScore` calcolati separatamente: un prezzo conveniente non riduce mai il punteggio
  di rischio.
- Analisi fotografica di base: quando carichi immagini, il modello viene istruito a
  segnalare indicatori visivi (umidità, muffa, crepe, infissi datati, ecc.), sempre con
  confidenza dichiarata e mai come diagnosi certa.
- Modalità demo funzionante senza `ANTHROPIC_API_KEY`.
- Salvataggio dei report e cronologia (localStorage del browser, nessun server coinvolto).
- Confronto affiancato di due report salvati.
- Condivisione di un report tramite link che incapsula i dati (nessun database): limiti
  dichiarati nell'interfaccia (non revocabile, nessun PIN reale, nessuna scadenza).
- PWA installabile: manifest, icone, service worker per l'app shell, Web Share Target su
  Android/Chrome (pagina `/condividi`), banner di installazione con istruzioni diverse per
  iOS e Android.
- Timeline di avanzamento reale durante l'analisi (non uno spinner generico).
- Pagina Privacy conforme ai principi GDPR (base giuridica, diritti, fornitori terzi),
  header di sicurezza, sitemap, robots.txt, pagina 404 personalizzata.
- Rate limiting in memoria e protezione SSRF su tutti gli endpoint che accettano URL o file.

### Dichiarate esplicitamente NON implementate (richiedono risorse esterne non disponibili in questo ambiente)

- **Mappa interattiva e rischi geografici** (alluvioni, sismico, radon, ecc.): richiedono
  chiavi API di provider di mappe e dataset geologici/ambientali che non sono stati forniti.
  Non sono stati simulati con dati finti, come richiesto: semplicemente non esistono
  nell'interfaccia.
- **Database persistente lato server** (Postgres o simile): richiede credenziali/servizio
  che non sono stati forniti. I "report salvati" restano quindi solo nel browser
  dell'utente (funzione comunque reale, non simulata, ma con questo limite dichiarato).
- **Adapter dedicati per singoli portali immobiliari** e **provider OCR esterno**: la
  pipeline usa solo parsing generico (Open Graph, JSON-LD, euristiche testuali).
- **Autenticazione utente** (magic link/social login): non implementata; tutte le
  funzionalità (demo, analisi, salvataggio locale) sono disponibili senza account.
- **Estensione browser/bookmarklet**, **collaborazione multi-utente**, **monitoraggio
  automatico degli annunci nel tempo**: non implementate (sviluppo successivo).
- **Provider di mercato avanzati** per confronto con immobili comparabili reali: il report
  usa solo dati dichiarati dall'utente o dedotti dall'annuncio stesso, mai stime di mercato
  inventate.

## Funzionalità rimandate a una versione successiva

- Persistenza lato server con database (vedi sopra): abiliterebbe cronologia cross-device,
  condivisione con link revocabile/scadenza/PIN reali, account utente.
- Integrazione con banche dati catastali, ipotecarie o quotazioni immobiliari ufficiali.
- OCR/estrazione strutturata dedicata per PDF e immagini (planimetrie, APE, visure), oltre
  alla lettura nativa del modello.
- Calcolo automatico di imposte, spese notarili e altri oneri fiscali in base al regime
  applicabile (attualmente questi importi sono sempre segnalati come "da preventivare").
- Mappa e rischi geografici (vedi sopra).
- Provider AI alternativi (es. OpenAI) da collegare tramite l'interfaccia `AIProvider` già
  predisposta.
- Rate limiting distribuito (Redis o simile) per ambienti multi-istanza.
- Localizzazione in altre lingue (l'MVP è interamente e solo in italiano).
