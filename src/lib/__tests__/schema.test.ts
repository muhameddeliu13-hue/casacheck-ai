import { describe, expect, it } from "vitest";
import { AnalysisResultSchema, PropertyInputSchema } from "../schema";
import { DEMO_ANALYSIS_RESULT, DEMO_PROPERTY_INPUT } from "../demo-data";

describe("AnalysisResultSchema", () => {
  it("valida correttamente il report demo", () => {
    const result = AnalysisResultSchema.safeParse(DEMO_ANALYSIS_RESULT);
    expect(result.success).toBe(true);
  });

  it("rifiuta un output AI con overallScore fuori range", () => {
    const invalid = { ...DEMO_ANALYSIS_RESULT, overallScore: 150 };
    const result = AnalysisResultSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("rifiuta un output AI senza categoryScores", () => {
    const invalid = { ...DEMO_ANALYSIS_RESULT, categoryScores: [] };
    const result = AnalysisResultSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("rifiuta un red flag con severità non ammessa", () => {
    const invalid = {
      ...DEMO_ANALYSIS_RESULT,
      redFlags: [{ ...DEMO_ANALYSIS_RESULT.redFlags[0], severity: "gravissima" }],
    };
    const result = AnalysisResultSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("non rifiuta JSON malformato mostrandolo all'utente (deve fallire in modo gestito)", () => {
    const result = AnalysisResultSchema.safeParse({ not: "valid" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThan(0);
    }
  });
});

describe("PropertyInputSchema", () => {
  it("valida l'input demo", () => {
    const result = PropertyInputSchema.safeParse(DEMO_PROPERTY_INPUT);
    expect(result.success).toBe(true);
  });

  it("richiede un testo annuncio di almeno 30 caratteri", () => {
    const result = PropertyInputSchema.safeParse({ ...DEMO_PROPERTY_INPUT, listingText: "troppo corto" });
    expect(result.success).toBe(false);
  });

  it("richiede una località", () => {
    const result = PropertyInputSchema.safeParse({ ...DEMO_PROPERTY_INPUT, location: "" });
    expect(result.success).toBe(false);
  });
});
