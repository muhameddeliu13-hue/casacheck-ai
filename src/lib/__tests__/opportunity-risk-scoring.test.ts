import { describe, expect, it } from "vitest";
import { computeOpportunityScore, computeRiskScore } from "../scoring";
import type { CategoryScore, RedFlag } from "../schema";

function cat(overrides: Partial<CategoryScore>): CategoryScore {
  return {
    category: "trasparenza",
    label: "x",
    score: 70,
    riskLevel: "da_verificare",
    explanation: "e",
    evidence: [],
    recommendedChecks: [],
    ...overrides,
  };
}

function flag(overrides: Partial<RedFlag>): RedFlag {
  return {
    id: "x",
    title: "x",
    severity: "critica",
    explanation: "e",
    evidenceQuote: "q",
    possibleConsequence: "c",
    recommendedAction: "a",
    confidence: "alta",
    origin: "regola",
    ...overrides,
  };
}

describe("computeOpportunityScore / computeRiskScore separation", () => {
  it("un prezzo molto conveniente non riduce mai il punteggio di rischio", () => {
    const categories = [
      cat({ category: "prezzo_economico", score: 95 }),
      cat({ category: "liquidita_rivendibilita", score: 90 }),
      cat({ category: "situazione_giuridica", score: 10, riskLevel: "critico" }),
      cat({ category: "conformita_urbanistica_catastale", score: 15, riskLevel: "critico" }),
    ];
    const flags = [flag({ severity: "critica" }), flag({ severity: "critica" })];

    const opportunity = computeOpportunityScore(categories);
    const risk = computeRiskScore(categories, flags);

    expect(opportunity).toBeGreaterThan(80);
    expect(risk).toBeGreaterThan(60); // rischio resta alto nonostante l'ottima convenienza
  });

  it("nessun red flag e categorie di rischio buone producono un riskScore basso", () => {
    const categories = [
      cat({ category: "situazione_giuridica", score: 90, riskLevel: "positivo" }),
      cat({ category: "conformita_urbanistica_catastale", score: 90, riskLevel: "positivo" }),
      cat({ category: "condizioni_tecniche", score: 85, riskLevel: "positivo" }),
    ];
    const risk = computeRiskScore(categories, []);
    expect(risk).toBeLessThan(35);
  });

  it("resta sempre entro 0-100", () => {
    const categories = [cat({ score: 0 }), cat({ score: 100 })];
    const manyFlags = Array.from({ length: 15 }, () => flag({ severity: "critica" }));
    expect(computeOpportunityScore(categories)).toBeGreaterThanOrEqual(0);
    expect(computeOpportunityScore(categories)).toBeLessThanOrEqual(100);
    expect(computeRiskScore(categories, manyFlags)).toBeGreaterThanOrEqual(0);
    expect(computeRiskScore(categories, manyFlags)).toBeLessThanOrEqual(100);
  });
});
