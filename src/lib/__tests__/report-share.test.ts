import { describe, expect, it } from "vitest";
import { decodeShareToken, encodeReportToShareToken, redactAddressFromReport } from "../report-share";
import { DEMO_ANALYSIS_RESULT } from "../demo-data";

describe("report sharing (encode/decode round-trip)", () => {
  it("un report codificato e poi decodificato è identico all'originale", () => {
    const token = encodeReportToShareToken(DEMO_ANALYSIS_RESULT);
    const decoded = decodeShareToken(token);
    expect(decoded).toEqual(DEMO_ANALYSIS_RESULT);
  });

  it("un token corrotto restituisce null invece di lanciare un'eccezione", () => {
    expect(decodeShareToken("questo-non-e-un-token-valido!!!")).toBeNull();
  });

  it("un token vuoto restituisce null", () => {
    expect(decodeShareToken("")).toBeNull();
  });

  it("redactAddressFromReport rimuove i fatti con etichette relative all'indirizzo", () => {
    const withAddress = {
      ...DEMO_ANALYSIS_RESULT,
      extractedFacts: [
        ...DEMO_ANALYSIS_RESULT.extractedFacts,
        {
          label: "Indirizzo",
          value: "Via Roma 1",
          source: { type: "campo_form" as const, detail: "Campo form" },
          confidence: "alta" as const,
        },
      ],
    };
    const redacted = redactAddressFromReport(withAddress);
    expect(redacted.extractedFacts.some((f) => f.label.toLowerCase().includes("indirizzo"))).toBe(false);
  });

  it("il link di condivisione con indirizzo nascosto contiene meno dati di quello completo", () => {
    const withAddress = {
      ...DEMO_ANALYSIS_RESULT,
      extractedFacts: [
        ...DEMO_ANALYSIS_RESULT.extractedFacts,
        {
          label: "Indirizzo",
          value: "Via Roma 1, Milano",
          source: { type: "campo_form" as const, detail: "Campo form" },
          confidence: "alta" as const,
        },
      ],
    };
    const fullToken = encodeReportToShareToken(withAddress);
    const redactedToken = encodeReportToShareToken(redactAddressFromReport(withAddress));
    expect(redactedToken.length).toBeLessThan(fullToken.length);
  });
});
