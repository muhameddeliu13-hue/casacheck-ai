import { describe, expect, it } from "vitest";
import {
  computeDataCompleteness,
  computeOverallScore,
  dataCompletenessToAnalysisConfidence,
} from "../scoring";
import type { CategoryScore, RedFlag } from "../schema";

function makeCategory(overrides: Partial<CategoryScore>): CategoryScore {
  return {
    category: "trasparenza",
    label: "Trasparenza",
    score: 70,
    riskLevel: "da_verificare",
    explanation: "spiegazione",
    evidence: [],
    recommendedChecks: [],
    ...overrides,
  };
}

function makeFlag(overrides: Partial<RedFlag>): RedFlag {
  return {
    id: "x",
    title: "x",
    severity: "attenzione",
    explanation: "e",
    evidenceQuote: "q",
    possibleConsequence: "c",
    recommendedAction: "a",
    confidence: "media",
    origin: "regola",
    ...overrides,
  };
}

describe("computeOverallScore", () => {
  it("restituisce 0 se non ci sono categorie", () => {
    expect(computeOverallScore([], [])).toBe(0);
  });

  it("riduce il punteggio in presenza di red flag critici", () => {
    const categories = [makeCategory({ score: 80 })];
    const noFlags = computeOverallScore(categories, []);
    const withCriticalFlags = computeOverallScore(categories, [
      makeFlag({ severity: "critica" }),
      makeFlag({ severity: "critica" }),
    ]);
    expect(withCriticalFlags).toBeLessThan(noFlags);
  });

  it("resta sempre entro 0-100", () => {
    const categories = [makeCategory({ score: 10 })];
    const manyFlags = Array.from({ length: 20 }, () => makeFlag({ severity: "critica" }));
    const score = computeOverallScore(categories, manyFlags);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe("computeDataCompleteness", () => {
  it("assegna un punteggio basso con pochissimi dati", () => {
    const score = computeDataCompleteness({
      hasPrice: false,
      hasSurface: false,
      hasCondoFees: false,
      hasEnergyClass: false,
      hasUrl: false,
      filesCount: 0,
      listingTextLength: 20,
    });
    expect(score).toBeLessThan(35);
  });

  it("assegna un punteggio alto con dati completi", () => {
    const score = computeDataCompleteness({
      hasPrice: true,
      hasSurface: true,
      hasCondoFees: true,
      hasEnergyClass: true,
      hasUrl: true,
      filesCount: 4,
      listingTextLength: 1200,
    });
    expect(score).toBeGreaterThan(70);
  });
});

describe("dataCompletenessToAnalysisConfidence", () => {
  it("mappa correttamente le soglie", () => {
    expect(dataCompletenessToAnalysisConfidence(10)).toBe("basso");
    expect(dataCompletenessToAnalysisConfidence(50)).toBe("medio");
    expect(dataCompletenessToAnalysisConfidence(90)).toBe("alto");
  });
});
