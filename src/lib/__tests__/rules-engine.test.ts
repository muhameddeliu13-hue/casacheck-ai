import { describe, expect, it } from "vitest";
import { dedupeRedFlags, runRuleEngine } from "../rules-engine";
import type { RedFlag } from "../schema";

describe("runRuleEngine", () => {
  it("rileva la nuda proprietà", () => {
    const flags = runRuleEngine("Vendesi appartamento in nuda proprietà, ottima occasione.");
    expect(flags.some((f) => f.id === "nuda-proprieta")).toBe(true);
  });

  it("rileva la vendita di una quota", () => {
    const flags = runRuleEngine("In vendita quota del 50% di un immobile in centro città.");
    expect(flags.some((f) => f.id === "vendita-quota")).toBe(true);
  });

  it("rileva l'assenza del bagno", () => {
    const flags = runRuleEngine("Bilocale con bagno da realizzare, prezzo interessante.");
    expect(flags.some((f) => f.id === "bagno-assente")).toBe(true);
  });

  it("rileva una difformità 'da regolarizzare'", () => {
    const flags = runRuleEngine("Piccola difformità da regolarizzare presente in planimetria.");
    expect(flags.some((f) => f.id === "da-regolarizzare")).toBe(true);
    expect(flags.some((f) => f.id === "difformita")).toBe(true);
  });

  it("rileva un immobile occupato", () => {
    const flags = runRuleEngine("Attenzione: l'immobile occupato risulta abitato dall'attuale proprietario.");
    expect(flags.some((f) => f.id === "immobile-occupato")).toBe(true);
  });

  it("rileva una condizione sospensiva legata al mutuo", () => {
    const flags = runRuleEngine("La proposta è subordinata all'ottenimento del mutuo da parte dell'acquirente.");
    expect(flags.some((f) => f.id === "condizione-mutuo")).toBe(true);
  });

  it("non genera falsi positivi su un annuncio pulito", () => {
    const flags = runRuleEngine(
      "Luminoso trilocale ristrutturato, classe energetica B, tutte le utenze regolarmente attive."
    );
    expect(flags.some((f) => f.severity === "critica")).toBe(false);
  });

  it("include una citazione (evidenceQuote) non vuota per ogni regola attivata", () => {
    const flags = runRuleEngine("Presente amianto in copertura, da bonificare.");
    for (const flag of flags) {
      expect(flag.evidenceQuote.length).toBeGreaterThan(0);
    }
  });
});

function makeFlag(overrides: Partial<RedFlag>): RedFlag {
  return {
    id: "bagno-assente",
    title: "Bagno assente o da realizzare",
    severity: "attenzione",
    explanation: "spiegazione",
    evidenceQuote: "quote",
    possibleConsequence: "conseguenza",
    recommendedAction: "azione",
    confidence: "media",
    origin: "regola",
    ...overrides,
  };
}

describe("dedupeRedFlags", () => {
  it("deduplica red flag con lo stesso id mantenendo la severità più alta", () => {
    const merged = dedupeRedFlags([
      makeFlag({ id: "bagno-assente", severity: "attenzione", origin: "regola" }),
      makeFlag({ id: "bagno-assente", severity: "alta", origin: "ai" }),
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0].severity).toBe("alta");
    expect(merged[0].origin).toBe("regola+ai");
  });

  it("ordina i red flag per severità decrescente", () => {
    const merged = dedupeRedFlags([
      makeFlag({ id: "a", title: "A", severity: "informativa" }),
      makeFlag({ id: "b", title: "B", severity: "critica" }),
      makeFlag({ id: "c", title: "C", severity: "attenzione" }),
    ]);
    expect(merged.map((f) => f.id)).toEqual(["b", "c", "a"]);
  });

  it("non deduplica red flag realmente distinti", () => {
    const merged = dedupeRedFlags([
      makeFlag({ id: "bagno-assente", title: "Bagno assente" }),
      makeFlag({ id: "cucina-assente", title: "Cucina assente" }),
    ]);
    expect(merged).toHaveLength(2);
  });
});
