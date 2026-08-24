import { describe, expect, it } from "vitest";
import { extractHeuristicFields } from "../listing-ingestion";

describe("extractHeuristicFields", () => {
  it("estrae il prezzo in formato italiano", () => {
    const result = extractHeuristicFields("Vendesi appartamento a soli € 185.000 trattabili.");
    expect(result.price?.value).toBe(185000);
    expect(result.price?.status).toBe("dichiarato");
  });

  it("estrae la superficie in mq", () => {
    const result = extractHeuristicFields("Ampio trilocale di 95 mq con doppia esposizione.");
    expect(result.surfaceCommercial?.value).toBe(95);
  });

  it("deduce i locali da una parola come 'trilocale' con bassa confidenza", () => {
    const result = extractHeuristicFields("Splendido trilocale ristrutturato in centro.");
    expect(result.rooms?.value).toBe(3);
    expect(result.rooms?.status).toBe("inferito");
    expect(result.rooms?.confidence).toBe("bassa");
  });

  it("preferisce il numero esplicito di locali quando presente", () => {
    const result = extractHeuristicFields("Appartamento con 4 locali e 2 bagni.");
    expect(result.rooms?.value).toBe(4);
    expect(result.rooms?.status).toBe("dichiarato");
    expect(result.bathrooms?.value).toBe(2);
  });

  it("estrae la classe energetica", () => {
    const result = extractHeuristicFields("Classe energetica: D, riscaldamento autonomo.");
    expect(result.energyClass?.value).toBe("D");
    expect(result.heating?.value).toBe("autonomo");
  });

  it("rileva l'assenza esplicita dell'ascensore", () => {
    const result = extractHeuristicFields("Palazzina d'epoca senza ascensore, secondo piano.");
    expect(result.elevator?.value).toBe(false);
  });

  it("rileva la presenza dell'ascensore quando dichiarata", () => {
    const result = extractHeuristicFields("Immobile servito da ascensore e con balcone panoramico.");
    expect(result.elevator?.value).toBe(true);
    expect(result.balcony?.value).toBe(true);
  });

  it("individua i termini sospetti nel testo", () => {
    const result = extractHeuristicFields("Vendita in nuda proprietà, immobile occupato da regolarizzare.");
    expect(result.suspiciousTerms).toContain("nuda proprietà");
    expect(result.suspiciousTerms).toContain("immobile occupato");
    expect(result.suspiciousTerms).toContain("da regolarizzare");
  });

  it("non estrae nulla da un testo privo di dati riconoscibili", () => {
    const result = extractHeuristicFields("Bellissimo, da vedere assolutamente.");
    expect(result.price).toBeUndefined();
    expect(result.surfaceCommercial).toBeUndefined();
    expect(result.suspiciousTerms).toEqual([]);
  });
});
