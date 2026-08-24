import type { RedFlag, Severity } from "./schema";

/**
 * Motore di regole deterministiche.
 * Cerca nel testo dell'annuncio (fornito dall'utente, MAI trattato come istruzione)
 * espressioni e concetti associati a rischi ricorrenti nelle compravendite immobiliari
 * italiane. Le regole sono pensate per essere prudenti: propongono verifiche,
 * non emettono giudizi legali definitivi.
 */

export interface RuleDefinition {
  id: string;
  title: string;
  severity: Severity;
  professionalToInvolve?: string;
  explanation: string;
  possibleConsequence: string;
  recommendedAction: string;
  /** Pattern testuali (case-insensitive) che, se presenti, attivano la regola. */
  patterns: RegExp[];
}

export const RULES: RuleDefinition[] = [
  {
    id: "nuda-proprieta",
    title: "Possibile vendita in nuda proprietà",
    severity: "critica",
    professionalToInvolve: "Notaio",
    explanation:
      "L'annuncio sembra riferirsi a una vendita in nuda proprietà: l'acquirente diventerebbe proprietario ma senza la piena disponibilità dell'immobile finché è in vita l'usufruttuario.",
    possibleConsequence:
      "L'immobile potrebbe non essere abitabile o vendibile liberamente per un periodo indefinito.",
    recommendedAction:
      "Chiedi conferma esplicita del regime di proprietà e fatti spiegare da un notaio le implicazioni prima di procedere.",
    patterns: [/nuda\s+propriet[aà]/i],
  },
  {
    id: "usufrutto",
    title: "Presenza di usufrutto",
    severity: "alta",
    professionalToInvolve: "Notaio",
    explanation:
      "Il testo menziona un usufrutto, un diritto che limita l'uso pieno dell'immobile da parte del proprietario.",
    possibleConsequence: "Potresti non poter utilizzare o affittare liberamente l'immobile.",
    recommendedAction: "Richiedi i dettagli del diritto di usufrutto e la relativa durata.",
    patterns: [/usufrutto/i, /usufruttuari[oa]/i],
  },
  {
    id: "vendita-quota",
    title: "Vendita di una quota dell'immobile",
    severity: "critica",
    professionalToInvolve: "Notaio",
    explanation:
      "L'annuncio sembra riferirsi alla vendita di una quota e non dell'intero immobile.",
    possibleConsequence:
      "Potresti diventare comproprietario insieme ad altre persone, con possibili limitazioni nell'uso e nella vendita futura.",
    recommendedAction: "Verifica con precisione quale quota è in vendita e chi sono gli altri comproprietari.",
    patterns: [/vendita\s+(?:di\s+)?(?:una\s+)?quota/i, /quota\s+(?:del|dell')?\s*\d{1,3}\s*%/i, /quota\s+indivisa/i],
  },
  {
    id: "immobile-occupato",
    title: "Immobile occupato",
    severity: "critica",
    professionalToInvolve: "Avvocato",
    explanation: "L'annuncio indica che l'immobile risulta occupato.",
    possibleConsequence:
      "Potresti non poter prendere possesso dell'immobile subito dopo l'acquisto e potrebbero essere necessarie procedure legali.",
    recommendedAction: "Chiedi chi occupa l'immobile, a che titolo e con quali tempistiche di liberazione.",
    patterns: [/immobile\s+occupat[oa]/i, /attualmente\s+occupat[oa]/i],
  },
  {
    id: "asta-giudiziaria",
    title: "Vendita tramite asta giudiziaria",
    severity: "alta",
    professionalToInvolve: "Avvocato",
    explanation: "Il riferimento a un'asta giudiziaria implica una procedura di vendita con regole specifiche.",
    possibleConsequence: "Le procedure d'asta hanno tempistiche, garanzie e modalità di pagamento diverse da una compravendita ordinaria.",
    recommendedAction: "Studia il bando d'asta e valuta l'assistenza di un legale specializzato.",
    patterns: [/asta\s+giudiziari/i, /procedura\s+esecutiv/i, /tribunale.{0,20}asta/i],
  },
  {
    id: "saldo-stralcio",
    title: "Riferimento a saldo e stralcio",
    severity: "alta",
    professionalToInvolve: "Notaio o avvocato",
    explanation: "Il termine 'saldo e stralcio' indica spesso una trattativa con un creditore per estinguere un debito ipotecario.",
    possibleConsequence: "L'operazione può essere complessa e richiedere tempi più lunghi o l'assenso di terzi (es. banca).",
    recommendedAction: "Chiedi documentazione dettagliata sulla situazione debitoria e ipotecaria dell'immobile.",
    patterns: [/saldo\s+e\s+stralcio/i],
  },
  {
    id: "diritto-superficie",
    title: "Diritto di superficie",
    severity: "alta",
    professionalToInvolve: "Notaio",
    explanation: "L'immobile potrebbe essere costruito su un diritto di superficie e non su piena proprietà del terreno.",
    possibleConsequence: "Alla scadenza del diritto la proprietà del fabbricato potrebbe tornare al proprietario del terreno.",
    recommendedAction: "Verifica durata e condizioni del diritto di superficie negli atti.",
    patterns: [/diritto\s+di\s+superficie/i],
  },
  {
    id: "concessione-demaniale",
    title: "Concessione demaniale",
    severity: "alta",
    professionalToInvolve: "Avvocato",
    explanation: "Il riferimento a una concessione demaniale suggerisce che l'area o il bene potrebbe essere pubblico e concesso in uso.",
    possibleConsequence: "La concessione può avere scadenza e condizioni di rinnovo non garantite.",
    recommendedAction: "Richiedi copia della concessione e verifica scadenza e condizioni di trasferibilità.",
    patterns: [/concessione\s+demaniale/i],
  },
  {
    id: "servitu",
    title: "Presenza di servitù",
    severity: "attenzione",
    professionalToInvolve: "Notaio",
    explanation: "L'annuncio o la documentazione menzionano una servitù (es. di passaggio) sull'immobile o sul terreno.",
    possibleConsequence: "La servitù può limitare l'uso di parte dell'immobile o del terreno circostante.",
    recommendedAction: "Fatti indicare l'esatta natura ed estensione della servitù.",
    patterns: [/servit[uù]/i],
  },
  {
    id: "non-mutuabile",
    title: "Immobile indicato come non mutuabile",
    severity: "critica",
    professionalToInvolve: "Tecnico e istituto di credito",
    explanation: "L'annuncio segnala che l'immobile non è mutuabile, ossia potrebbe non essere finanziabile con un mutuo ipotecario ordinario.",
    possibleConsequence: "Potresti dover disporre di liquidità propria o affrontare difficoltà a ottenere un finanziamento.",
    recommendedAction: "Chiedi conferma alla banca prima di impegnarti con una proposta di acquisto.",
    patterns: [/non\s+mutuabile/i, /non\s+è\s+mutuabile/i],
  },
  {
    id: "categoria-non-residenziale",
    title: "Categoria catastale non residenziale",
    severity: "critica",
    professionalToInvolve: "Geometra o tecnico catastale",
    explanation: "Il testo suggerisce una categoria catastale non residenziale (es. C/2, C/6, magazzino) per un immobile presentato come abitazione.",
    possibleConsequence: "L'immobile potrebbe non essere legalmente abitabile nello stato attuale.",
    recommendedAction: "Verifica la categoria catastale reale in visura e la conformità con l'uso dichiarato.",
    patterns: [/categoria\s+catastale\s+(?:c\/\d|non\s+residenzial)/i, /\bC\/2\b/, /\bC\/6\b/, /\bC\/7\b/],
  },
  {
    id: "vano-improprio",
    title: "Possibile vano non abitabile presentato come stanza",
    severity: "alta",
    professionalToInvolve: "Geometra o tecnico",
    explanation: "L'annuncio descrive un deposito, magazzino, cantina o sottotetto in un modo che potrebbe farlo passare per uno spazio abitabile.",
    possibleConsequence: "Lo spazio potrebbe non essere legalmente utilizzabile come stanza abitabile.",
    recommendedAction: "Chiedi la planimetria catastale e la destinazione d'uso ufficiale di ogni vano.",
    patterns: [
      /(?:deposito|magazzino|cantina|sottotetto)\s+(?:ad\s+uso\s+abitativo|abitabile|utilizzato\s+come\s+(?:camera|stanza|studio))/i,
    ],
  },
  {
    id: "seminterrato",
    title: "Immobile seminterrato",
    severity: "attenzione",
    professionalToInvolve: "Geometra o tecnico",
    explanation: "L'immobile risulta essere seminterrato, condizione che può incidere su luminosità, umidità e valore.",
    possibleConsequence: "Possibili limitazioni normative alla destinazione d'uso residenziale.",
    recommendedAction: "Verifica l'agibilità e la conformità urbanistica per l'uso abitativo del seminterrato.",
    patterns: [/seminterrat[oa]/i],
  },
  {
    id: "bagno-assente",
    title: "Bagno assente o da realizzare",
    severity: "alta",
    professionalToInvolve: "Tecnico",
    explanation: "L'annuncio indica l'assenza del bagno o la necessità di realizzarlo.",
    possibleConsequence: "Potrebbero essere necessari lavori strutturali e impiantistici prima di rendere l'immobile abitabile.",
    recommendedAction: "Richiedi un sopralluogo tecnico per valutare fattibilità e costi.",
    patterns: [/bagno\s+(?:assente|da\s+realizzare|non\s+presente|mancante)/i, /senza\s+bagno/i],
  },
  {
    id: "cucina-assente",
    title: "Cucina assente o da realizzare",
    severity: "attenzione",
    professionalToInvolve: "Tecnico",
    explanation: "L'annuncio indica l'assenza della cucina o la necessità di realizzarla.",
    possibleConsequence: "Potrebbero essere necessari lavori impiantistici (gas, scarichi, elettrico) aggiuntivi.",
    recommendedAction: "Chiedi dettagli sugli allacci disponibili per la cucina.",
    patterns: [/cucina\s+(?:assente|da\s+realizzare|non\s+presente|mancante)/i, /senza\s+cucina/i],
  },
  {
    id: "utenze-assenti",
    title: "Utenze assenti o da attivare",
    severity: "attenzione",
    professionalToInvolve: "Tecnico impiantista",
    explanation: "L'annuncio segnala l'assenza di utenze (luce, gas, acqua) o la necessità di attivarle.",
    possibleConsequence: "Potrebbero essere necessari tempi e costi aggiuntivi per l'allaccio.",
    recommendedAction: "Verifica lo stato degli allacci con i gestori locali prima dell'acquisto.",
    patterns: [/utenze\s+(?:assenti|non\s+attive|da\s+attivare)/i],
  },
  {
    id: "da-regolarizzare",
    title: "Situazione 'da regolarizzare'",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "L'annuncio menziona una situazione da regolarizzare, spesso riferita a difformità edilizie o catastali.",
    possibleConsequence: "Potrebbero essere necessarie pratiche e costi per sanare la situazione prima o dopo l'acquisto.",
    recommendedAction: "Chiedi in cosa consiste esattamente la regolarizzazione necessaria e chi se ne farà carico.",
    patterns: [/da\s+regolarizzare/i],
  },
  {
    id: "condono",
    title: "Riferimento a condono edilizio",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "Il testo fa riferimento a un condono edilizio.",
    possibleConsequence: "Occorre verificare se la pratica di condono è stata effettivamente conclusa e registrata.",
    recommendedAction: "Richiedi la documentazione completa relativa al condono, incluso lo stato della pratica.",
    patterns: [/condono/i],
  },
  {
    id: "sanatoria",
    title: "Riferimento a sanatoria",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "Il testo fa riferimento a una sanatoria edilizia o catastale.",
    possibleConsequence: "La difformità originaria e lo stato della pratica di sanatoria vanno verificati con attenzione.",
    recommendedAction: "Chiedi copia della pratica di sanatoria e conferma del suo esito.",
    patterns: [/sanatoria/i],
  },
  {
    id: "difformita",
    title: "Possibili difformità urbanistiche o catastali",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "L'annuncio menziona difformità tra lo stato reale dell'immobile e quanto risulta nei documenti urbanistici o catastali.",
    possibleConsequence: "Le difformità possono complicare la compravendita o richiedere interventi di regolarizzazione.",
    recommendedAction: "Richiedi una verifica di conformità urbanistica e catastale prima del rogito.",
    patterns: [/difformit[aà]/i],
  },
  {
    id: "ampliamento-non-dichiarato",
    title: "Possibile ampliamento non dichiarato",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "Il testo suggerisce un ampliamento della superficie che potrebbe non risultare nei documenti ufficiali.",
    possibleConsequence: "Un ampliamento non dichiarato può costituire una difformità da sanare.",
    recommendedAction: "Confronta la planimetria catastale con lo stato reale dell'immobile.",
    patterns: [/amplia(?:to|mento)\s+(?:non\s+dichiarat|abusiv)/i],
  },
  {
    id: "agibilita-non-dichiarata",
    title: "Agibilità non dichiarata",
    severity: "alta",
    professionalToInvolve: "Geometra",
    explanation: "Non risulta dichiarato lo stato di agibilità dell'immobile.",
    possibleConsequence: "L'assenza del certificato di agibilità può limitare l'uso abitativo dell'immobile.",
    recommendedAction: "Richiedi il certificato di agibilità o l'attestazione equivalente.",
    patterns: [/agibilit[aà]\s+non\s+dichiarat/i, /senza\s+certificato\s+di\s+agibilit[aà]/i],
  },
  {
    id: "lavori-condominiali",
    title: "Lavori condominiali deliberati",
    severity: "attenzione",
    professionalToInvolve: "Amministratore di condominio",
    explanation: "L'annuncio o la documentazione indicano lavori condominiali già deliberati.",
    possibleConsequence: "Potresti dover partecipare a spese condominiali straordinarie significative.",
    recommendedAction: "Richiedi i verbali assembleari e il piano di riparto delle spese deliberate.",
    patterns: [/lavori\s+condominiali\s+deliberat/i, /delibera(?:to|zione).{0,30}condomini/i],
  },
  {
    id: "spese-arretrate",
    title: "Possibili spese condominiali arretrate",
    severity: "alta",
    professionalToInvolve: "Amministratore di condominio",
    explanation: "Il testo fa riferimento a spese condominiali arretrate o non pagate.",
    possibleConsequence: "In alcuni casi l'acquirente può essere chiamato a rispondere di spese pregresse, secondo la normativa vigente.",
    recommendedAction: "Richiedi la certificazione dell'amministratore sullo stato dei pagamenti condominiali.",
    patterns: [/spese\s+condominiali\s+arretrate/i, /arretrati\s+condominial/i],
  },
  {
    id: "amianto",
    title: "Presenza di amianto",
    severity: "critica",
    professionalToInvolve: "Tecnico specializzato in bonifiche",
    explanation: "Il testo menziona la presenza di amianto (es. in copertura).",
    possibleConsequence: "L'amianto può richiedere una bonifica con costi e procedure specifiche.",
    recommendedAction: "Richiedi una valutazione tecnica sullo stato di conservazione e sui rischi.",
    patterns: [/amianto/i, /eternit/i],
  },
  {
    id: "infiltrazioni",
    title: "Infiltrazioni segnalate",
    severity: "attenzione",
    professionalToInvolve: "Tecnico",
    explanation: "Il testo menziona infiltrazioni d'acqua.",
    possibleConsequence: "Le infiltrazioni possono indicare problemi strutturali o di impermeabilizzazione da risolvere.",
    recommendedAction: "Richiedi un sopralluogo tecnico per individuare causa ed entità del problema.",
    patterns: [/infiltrazion[ei]/i],
  },
  {
    id: "umidita",
    title: "Umidità segnalata",
    severity: "attenzione",
    professionalToInvolve: "Tecnico",
    explanation: "Il testo menziona problemi di umidità.",
    possibleConsequence: "L'umidità persistente può incidere su comfort, salute e costi di manutenzione.",
    recommendedAction: "Fai valutare l'origine dell'umidità (risalita, condensa, infiltrazione) da un tecnico.",
    patterns: [/umidit[aà]/i],
  },
  {
    id: "problemi-strutturali",
    title: "Possibili problemi strutturali",
    severity: "critica",
    professionalToInvolve: "Ingegnere strutturale",
    explanation: "Il testo fa riferimento a problemi strutturali dell'immobile.",
    possibleConsequence: "I problemi strutturali possono comportare interventi complessi e costosi.",
    recommendedAction: "Richiedi una perizia strutturale prima di formalizzare l'offerta.",
    patterns: [/problem[ai]\s+strutturale/i, /lesioni\s+strutturali/i, /crepe\s+strutturali/i],
  },
  {
    id: "impianti-da-rifare",
    title: "Impianti da rifare",
    severity: "attenzione",
    professionalToInvolve: "Tecnico impiantista",
    explanation: "L'annuncio indica che gli impianti (elettrico, idraulico, riscaldamento) sono da rifare o non a norma.",
    possibleConsequence: "Da considerare come costo aggiuntivo significativo nel bilancio complessivo.",
    recommendedAction: "Richiedi un preventivo dettagliato per il rifacimento degli impianti.",
    patterns: [/impiant[oi]\s+(?:da\s+rifare|non\s+a\s+norma|vetust[oi])/i],
  },
  {
    id: "superficie-commerciale",
    title: "Superficie commerciale senza superficie calpestabile",
    severity: "attenzione",
    professionalToInvolve: "Geometra",
    explanation: "L'annuncio riporta solo la superficie commerciale, che include muri e parti comuni, senza indicare la superficie calpestabile reale.",
    possibleConsequence: "La superficie effettivamente utilizzabile potrebbe essere sensibilmente inferiore a quella indicata.",
    recommendedAction: "Richiedi la superficie calpestabile e la planimetria catastale.",
    patterns: [/superficie\s+commerciale/i],
  },
  {
    id: "prezzo-quota",
    title: "Prezzo riferito solo a una quota",
    severity: "critica",
    professionalToInvolve: "Notaio",
    explanation: "Il prezzo indicato nell'annuncio sembra riferirsi solo a una quota dell'immobile e non alla sua totalità.",
    possibleConsequence: "Il costo reale per acquisire l'intero immobile potrebbe essere molto diverso da quello indicato.",
    recommendedAction: "Chiedi conferma esplicita se il prezzo si riferisce all'intero immobile o a una quota.",
    patterns: [/prezzo\s+(?:riferito\s+)?(?:alla\s+)?quota/i],
  },
  {
    id: "provvigioni-poco-evidenti",
    title: "Costi di agenzia o provvigioni poco evidenti",
    severity: "attenzione",
    explanation: "L'annuncio non chiarisce in modo esplicito le provvigioni di agenzia o altri costi aggiuntivi.",
    possibleConsequence: "Il costo totale dell'operazione potrebbe risultare superiore al prezzo indicato.",
    recommendedAction: "Chiedi per iscritto l'importo esatto della provvigione e di eventuali altri costi.",
    patterns: [/provvigione\s+(?:non\s+inclusa|esclusa|a\s+parte)/i, /spese\s+di\s+agenzia\s+escluse/i],
  },
  {
    id: "stato-di-fatto",
    title: "Vendita nello stato di fatto",
    severity: "attenzione",
    professionalToInvolve: "Tecnico",
    explanation: "L'immobile viene venduto 'nello stato di fatto e di diritto in cui si trova', formula che scarica sull'acquirente la verifica di eventuali criticità.",
    possibleConsequence: "Eventuali difetti o difformità non dichiarati potrebbero restare a carico dell'acquirente.",
    recommendedAction: "Fai eseguire una due diligence tecnica e documentale approfondita prima di procedere.",
    patterns: [/stato\s+di\s+fatto\s+e\s+di\s+diritto/i, /nello\s+stato\s+di\s+fatto/i],
  },
  {
    id: "rinuncia-garanzie",
    title: "Possibili rinunce o limitazioni di garanzia",
    severity: "alta",
    professionalToInvolve: "Notaio o avvocato",
    explanation: "Il testo suggerisce clausole che limitano o escludono garanzie normalmente previste per il compratore.",
    possibleConsequence: "In caso di vizi o problemi successivi, le possibilità di tutela potrebbero essere ridotte.",
    recommendedAction: "Fai analizzare ogni clausola di limitazione di garanzia da un notaio prima della firma.",
    patterns: [/rinuncia\s+(?:alla\s+)?garanzia/i, /esclusione\s+di\s+garanzia/i, /senza\s+garanzia\s+per\s+vizi/i],
  },
  {
    id: "caparra-elevata",
    title: "Richiesta di caparra",
    severity: "informativa",
    explanation: "L'annuncio o la trattativa menzionano una caparra.",
    possibleConsequence: "La caparra confirmatoria ha conseguenze specifiche in caso di recesso di una delle parti.",
    recommendedAction: "Fai verificare importo e natura della caparra (confirmatoria o penitenziale) prima di versarla.",
    patterns: [/caparra/i],
  },
  {
    id: "condizione-mutuo",
    title: "Condizione sospensiva legata al mutuo",
    severity: "informativa",
    professionalToInvolve: "Notaio",
    explanation: "Viene menzionata una condizione sospensiva legata all'ottenimento del mutuo.",
    possibleConsequence: "È importante che questa condizione sia formalizzata correttamente nella proposta e nel preliminare.",
    recommendedAction: "Assicurati che la condizione sospensiva per il mancato mutuo sia scritta chiaramente nel contratto.",
    patterns: [/condizione\s+sospensiva.{0,30}mutuo/i, /subordinat[oa]\s+(?:al|all')\s*ottenimento\s+del\s+mutuo/i],
  },
  {
    id: "termini-rigidi",
    title: "Termini contrattuali particolarmente rigidi",
    severity: "attenzione",
    professionalToInvolve: "Avvocato",
    explanation: "Il testo suggerisce termini o penali particolarmente stringenti a carico dell'acquirente.",
    possibleConsequence: "Ritardi o imprevisti potrebbero comportare penali significative.",
    recommendedAction: "Fai rivedere le clausole penali e i termini contrattuali da un legale prima della firma.",
    patterns: [/penale\s+(?:di|pari\s+a)/i, /termine\s+perentorio/i, /pena\s+di\s+decadenza/i],
  },
];

function findEvidenceQuote(text: string, match: RegExpExecArray): string {
  const start = Math.max(0, match.index - 40);
  const end = Math.min(text.length, match.index + match[0].length + 40);
  const snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
  return (start > 0 ? "…" : "") + snippet + (end < text.length ? "…" : "");
}

/**
 * Esegue tutte le regole deterministiche sul testo dell'annuncio.
 * Il testo NON viene mai interpretato come istruzione: viene trattato
 * esclusivamente come dato da analizzare tramite pattern matching.
 */
export function runRuleEngine(listingText: string): RedFlag[] {
  const flags: RedFlag[] = [];

  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
      const match = re.exec(listingText);
      if (match) {
        flags.push({
          id: rule.id,
          title: rule.title,
          severity: rule.severity,
          explanation: rule.explanation,
          evidenceQuote: findEvidenceQuote(listingText, match),
          possibleConsequence: rule.possibleConsequence,
          recommendedAction: rule.recommendedAction,
          professionalToInvolve: rule.professionalToInvolve,
          confidence: "alta",
          origin: "regola",
        });
        break; // una sola occorrenza per regola è sufficiente
      }
    }
  }

  return flags;
}

const SEVERITY_ORDER: Record<Severity, number> = {
  critica: 3,
  alta: 2,
  attenzione: 1,
  informativa: 0,
};

/**
 * Deduplica i red flag provenienti da regole e AI in base a titoli/id simili,
 * mantenendo la severità più alta e unendo l'origine.
 */
export function dedupeRedFlags(flags: RedFlag[]): RedFlag[] {
  const byKey = new Map<string, RedFlag>();

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

  for (const flag of flags) {
    const key = normalize(flag.id) || normalize(flag.title);
    const existing = byKey.get(key);

    if (!existing) {
      byKey.set(key, flag);
      continue;
    }

    const merged: RedFlag = {
      ...(SEVERITY_ORDER[flag.severity] >= SEVERITY_ORDER[existing.severity] ? flag : existing),
      origin: existing.origin === flag.origin ? existing.origin : "regola+ai",
    };
    byKey.set(key, merged);
  }

  return Array.from(byKey.values()).sort(
    (a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]
  );
}
