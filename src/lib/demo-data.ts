import type { AnalysisResult, PropertyInput } from "./schema";

/**
 * Annuncio di esempio: appartamento economico vicino al mare, con criticità
 * tipiche (bagno da realizzare, classe energetica bassa, conformità non
 * dichiarata) usato per la modalità demo, funzionante senza ANTHROPIC_API_KEY.
 */
export const DEMO_PROPERTY_INPUT: PropertyInput = {
  title: "Bilocale vista mare, ottima occasione a due passi dalla spiaggia",
  url: "",
  listingText: `Vendesi bilocale di 50 mq a soli 300 metri dal mare, in zona tranquilla e ben servita.
L'appartamento è composto da soggiorno con angolo cottura, camera da letto e balcone con vista parziale mare.
Bagno da realizzare (attualmente presente solo l'allaccio). Prezzo davvero interessante per la zona: 68.000 euro trattabili.
L'immobile viene venduto nello stato di fatto in cui si trova. Classe energetica G.
Impianto elettrico datato, da verificare. Spese condominiali 40 euro/mese circa.
Comodo a negozi e mezzi pubblici. Ottimo per investimento o come casa vacanze.
Info in agenzia, provvigione esclusa.`,
  price: "68.000 €",
  location: "Comune costiero (esempio)",
  declaredSurface: "50 mq (superficie commerciale, non specificata la calpestabile)",
  condoFees: "40 €/mese circa",
  energyClass: "G",
  purpose: "investimento",
  consentToFileAnalysis: true,
};

export const DEMO_ANALYSIS_RESULT: AnalysisResult = {
  propertySummary:
    "Bilocale di circa 50 mq (superficie commerciale) a 300 metri dal mare, proposto a 68.000 € come possibile investimento. Il bagno risulta da realizzare e la classe energetica dichiarata è G. L'immobile è offerto nello stato di fatto in cui si trova.",
  verdict:
    "Prezzo interessante per la zona, ma le criticità tecniche ed energetiche vanno preventivate prima di decidere: senza documentazione su conformità e stato dell'impianto, il rischio resta più alto della convenienza dichiarata.",
  extractedFacts: [
    {
      label: "Prezzo richiesto",
      value: "68.000 € (trattabili)",
      source: { type: "testo_annuncio", detail: "Testo annuncio, paragrafo 2" },
      confidence: "alta",
    },
    {
      label: "Superficie dichiarata",
      value: "50 mq (superficie commerciale)",
      source: { type: "campo_form", detail: "Campo 'Superficie dichiarata'" },
      confidence: "media",
      note: "Non è specificata la superficie calpestabile.",
    },
    {
      label: "Classe energetica",
      value: "G",
      source: { type: "campo_form", detail: "Campo 'Classe energetica'" },
      confidence: "alta",
    },
    {
      label: "Bagno",
      value: "Da realizzare (presente solo l'allaccio)",
      source: { type: "testo_annuncio", detail: "Testo annuncio, paragrafo 3" },
      confidence: "alta",
    },
    {
      label: "Spese condominiali",
      value: "Circa 40 €/mese",
      source: { type: "testo_annuncio", detail: "Testo annuncio, paragrafo 4" },
      confidence: "media",
    },
    {
      label: "Conformità urbanistica e catastale",
      value: "Non dichiarata",
      source: { type: "non_disponibile", detail: "Nessuna informazione fornita" },
      confidence: "bassa",
    },
  ],
  overallScore: 38,
  opportunityScore: 58,
  riskScore: 66,
  analysisConfidence: "medio",
  dataCompleteness: 58,
  categoryScores: [
    {
      category: "trasparenza",
      label: "Trasparenza dell'annuncio",
      score: 45,
      riskLevel: "da_verificare",
      explanation:
        "L'annuncio dichiara alcune criticità (bagno da realizzare, stato di fatto) ma resta generico su documentazione e conformità.",
      evidence: ["Bagno da realizzare", "Vendita nello stato di fatto in cui si trova"],
      recommendedChecks: ["Richiedere planimetria aggiornata e documentazione completa"],
    },
    {
      category: "prezzo_economico",
      label: "Prezzo e informazioni economiche",
      score: 55,
      riskLevel: "da_verificare",
      explanation:
        "Il prezzo è dichiarato chiaramente ma la provvigione di agenzia è indicata come esclusa, senza importo.",
      evidence: ["Prezzo: 68.000 € trattabili", "Provvigione esclusa"],
      recommendedChecks: ["Richiedere per iscritto l'importo della provvigione"],
    },
    {
      category: "situazione_giuridica",
      label: "Situazione giuridica e disponibilità",
      score: 60,
      riskLevel: "da_verificare",
      explanation: "Non emergono elementi critici specifici, ma non è dichiarata la situazione ipotecaria.",
      evidence: [],
      recommendedChecks: ["Richiedere visura ipotecaria e catastale aggiornata"],
    },
    {
      category: "conformita_urbanistica_catastale",
      label: "Conformità urbanistica e catastale",
      score: 25,
      riskLevel: "critico",
      explanation:
        "La vendita 'nello stato di fatto' e l'assenza di informazioni su conformità e agibilità richiedono verifiche approfondite.",
      evidence: ["Vendita nello stato di fatto in cui si trova"],
      recommendedChecks: ["Verifica di conformità urbanistica e catastale con un geometra"],
    },
    {
      category: "condizioni_tecniche",
      label: "Condizioni tecniche",
      score: 30,
      riskLevel: "critico",
      explanation: "Bagno da realizzare e impianto elettrico datato indicano lavori necessari prima dell'abitabilità.",
      evidence: ["Bagno da realizzare", "Impianto elettrico datato, da verificare"],
      recommendedChecks: ["Sopralluogo tecnico con preventivo lavori"],
    },
    {
      category: "efficienza_energetica",
      label: "Efficienza energetica",
      score: 20,
      riskLevel: "critico",
      explanation: "La classe energetica G indica consumi potenzialmente elevati e necessità di interventi di efficientamento.",
      evidence: ["Classe energetica G"],
      recommendedChecks: ["Richiedere APE completo e valutare interventi di efficientamento"],
    },
    {
      category: "condominio",
      label: "Condominio",
      score: 55,
      riskLevel: "da_verificare",
      explanation: "Le spese condominiali sono indicate solo in modo approssimativo ('circa').",
      evidence: ["Spese condominiali 40 €/mese circa"],
      recommendedChecks: ["Richiedere l'ultimo rendiconto condominiale approvato"],
    },
    {
      category: "liquidita_rivendibilita",
      label: "Liquidità e futura rivendibilità",
      score: 50,
      riskLevel: "da_verificare",
      explanation:
        "La posizione vicino al mare può favorire la rivendibilità, ma le criticità tecniche ed energetiche potrebbero ridurre l'appeal senza interventi.",
      evidence: ["Vicinanza al mare (300 metri)"],
      recommendedChecks: ["Valutare il mercato locale per immobili comparabili"],
    },
    {
      category: "completezza_documentazione",
      label: "Completezza della documentazione",
      score: 25,
      riskLevel: "critico",
      explanation: "Non risultano allegati documenti (planimetria, APE, visura) a supporto dell'annuncio.",
      evidence: [],
      recommendedChecks: ["Richiedere planimetria, APE e visura catastale prima di formulare un'offerta"],
    },
  ],
  redFlags: [
    {
      id: "bagno-assente",
      title: "Bagno assente o da realizzare",
      severity: "alta",
      explanation: "L'annuncio indica l'assenza del bagno o la necessità di realizzarlo.",
      evidenceQuote: "Bagno da realizzare (attualmente presente solo l'allaccio)",
      possibleConsequence: "Potrebbero essere necessari lavori strutturali e impiantistici prima di rendere l'immobile abitabile.",
      recommendedAction: "Richiedi un sopralluogo tecnico per valutare fattibilità e costi.",
      professionalToInvolve: "Tecnico",
      confidence: "alta",
      origin: "regola",
    },
    {
      id: "stato-di-fatto",
      title: "Vendita nello stato di fatto",
      severity: "attenzione",
      explanation:
        "L'immobile viene venduto 'nello stato di fatto in cui si trova', formula che scarica sull'acquirente la verifica di eventuali criticità.",
      evidenceQuote: "L'immobile viene venduto nello stato di fatto in cui si trova",
      possibleConsequence: "Eventuali difetti o difformità non dichiarati potrebbero restare a carico dell'acquirente.",
      recommendedAction: "Fai eseguire una due diligence tecnica e documentale approfondita prima di procedere.",
      professionalToInvolve: "Tecnico",
      confidence: "alta",
      origin: "regola",
    },
    {
      id: "superficie-commerciale",
      title: "Superficie commerciale senza superficie calpestabile",
      severity: "attenzione",
      explanation:
        "L'annuncio riporta solo la superficie commerciale, senza indicare la superficie calpestabile reale.",
      evidenceQuote: "50 mq (superficie commerciale, non specificata la calpestabile)",
      possibleConsequence: "La superficie effettivamente utilizzabile potrebbe essere sensibilmente inferiore a quella indicata.",
      recommendedAction: "Richiedi la superficie calpestabile e la planimetria catastale.",
      professionalToInvolve: "Geometra",
      confidence: "media",
      origin: "regola",
    },
    {
      id: "provvigioni-poco-evidenti",
      title: "Costi di agenzia o provvigioni poco evidenti",
      severity: "attenzione",
      explanation: "L'annuncio non chiarisce in modo esplicito l'importo della provvigione di agenzia.",
      evidenceQuote: "Info in agenzia, provvigione esclusa",
      possibleConsequence: "Il costo totale dell'operazione potrebbe risultare superiore al prezzo indicato.",
      recommendedAction: "Chiedi per iscritto l'importo esatto della provvigione.",
      confidence: "media",
      origin: "regola",
    },
    {
      id: "classe-energetica-bassa",
      title: "Classe energetica bassa (G)",
      severity: "attenzione",
      explanation: "La classe energetica G indica consumi potenzialmente elevati per riscaldamento e raffrescamento.",
      evidenceQuote: "Classe energetica G",
      possibleConsequence: "Costi energetici più alti e possibile necessità di interventi di riqualificazione.",
      recommendedAction: "Valuta un preventivo per interventi di efficientamento energetico.",
      professionalToInvolve: "Certificatore energetico",
      confidence: "alta",
      origin: "regola+ai",
    },
  ],
  positiveSignals: [
    {
      title: "Posizione vicino al mare",
      explanation: "La vicinanza dichiarata al mare (300 metri) è generalmente un fattore positivo per la vivibilità e la rivendibilità futura.",
      evidenceQuote: "a soli 300 metri dal mare",
    },
    {
      title: "Prezzo trasparente",
      explanation: "Il prezzo richiesto è indicato in modo chiaro e non ambiguo.",
    },
  ],
  missingInformation: [
    { label: "Anno di costruzione", whyItMatters: "Utile per valutare lo stato generale e i possibili interventi necessari." },
    { label: "Documentazione catastale e urbanistica", whyItMatters: "Necessaria per verificare la conformità dell'immobile." },
    { label: "APE completo", whyItMatters: "Serve a comprendere nel dettaglio le prestazioni energetiche dichiarate." },
    { label: "Importo esatto della provvigione di agenzia", whyItMatters: "Incide sul costo reale complessivo dell'operazione." },
  ],
  energyAnalysis: {
    declaredClass: "G",
    whatTheClassMeans:
      "La classe G è la meno efficiente della scala energetica italiana: indica generalmente consumi elevati per riscaldamento, raffrescamento e produzione di acqua calda.",
    availableData: ["Classe energetica dichiarata: G"],
    elementsToCheck: [
      "Stato di infissi e serramenti",
      "Presenza e tipo di isolamento termico",
      "Tipologia e anzianità dell'impianto di riscaldamento",
      "Presenza di impianti di raffrescamento",
      "Eventuali fonti rinnovabili installate",
    ],
    possibleInterventions: [
      "Sostituzione o miglioramento degli infissi",
      "Coibentazione delle pareti o della copertura",
      "Efficientamento o sostituzione dell'impianto di riscaldamento",
    ],
    questionsForSeller: [
      "È disponibile l'APE completo e aggiornato?",
      "Quando è stato installato l'impianto di riscaldamento?",
      "Sono già stati fatti interventi di efficientamento energetico?",
    ],
    dataSource: "Campo form 'Classe energetica'; nessun APE caricato in questo esempio",
  },
  possibleAdditionalCosts: [
    { label: "Prezzo di acquisto", type: "dichiarato", value: "68.000 €" },
    { label: "Imposte di acquisto", type: "sconosciuto", value: "Da preventivare", note: "Dipende dal regime fiscale applicabile (prima casa, seconda casa, investimento)." },
    { label: "Onorario notarile", type: "sconosciuto", value: "Da preventivare" },
    { label: "Eventuale provvigione di agenzia", type: "sconosciuto", value: "Da richiedere all'agenzia" },
    { label: "Realizzazione bagno", type: "stima", value: "Voce da preventivare con un tecnico", note: "Il testo indica solo che è 'da realizzare', senza importi." },
    { label: "Rifacimento impianto elettrico", type: "stima", value: "Voce da preventivare con un tecnico" },
    { label: "Spese condominiali correnti", type: "dichiarato", value: "Circa 40 €/mese" },
  ],
  documentsToRequest: [
    { name: "Planimetria catastale aggiornata", reason: "Per verificare la conformità tra stato reale e stato catastale." },
    { name: "Visura catastale e ipotecaria", reason: "Per verificare intestazione, categoria catastale ed eventuali ipoteche o gravami." },
    { name: "Attestato di Prestazione Energetica (APE) completo", reason: "Per comprendere nel dettaglio le prestazioni energetiche dichiarate." },
    { name: "Certificato di agibilità", reason: "Per verificare che l'immobile sia legalmente abitabile." },
    { name: "Regolamento e ultimo rendiconto condominiale", reason: "Per conoscere spese correnti, eventuali arretrati e lavori deliberati." },
  ],
  questionsToAsk: [
    "Qual è la superficie calpestabile reale, oltre a quella commerciale?",
    "Quali lavori sono necessari per rendere agibile il bagno e quali costi comporta?",
    "L'immobile è conforme dal punto di vista urbanistico e catastale?",
    "Qual è l'importo esatto della provvigione di agenzia?",
    "Ci sono spese condominiali arretrate o lavori straordinari già deliberati?",
  ],
  professionalChecks: [
    { professional: "Geometra o tecnico abilitato", reason: "Per verificare conformità urbanistica, catastale e stato tecnico dell'immobile." },
    { professional: "Notaio", reason: "Per verificare la situazione giuridica, ipotecaria e le condizioni contrattuali." },
    { professional: "Certificatore energetico", reason: "Per approfondire la classe energetica dichiarata e gli interventi possibili." },
  ],
  finalAssessment:
    "L'immobile presenta un prezzo interessante e una posizione potenzialmente favorevole, ma i dati disponibili sono ancora incompleti e alcune criticità (bagno da realizzare, classe energetica G, vendita nello stato di fatto) richiedono verifiche tecniche e documentali prima di formulare un'offerta. Si consiglia di richiedere la documentazione mancante e di coinvolgere i professionisti indicati prima di procedere.",
  photoFindings: [],
  sources: [
    "Testo dell'annuncio fornito dall'utente",
    "Campi del modulo di inserimento (prezzo, superficie, spese condominiali, classe energetica)",
  ],
  isDemo: true,
};
