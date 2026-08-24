import type { CategoryKey } from "./schema";

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  trasparenza: "Trasparenza dell'annuncio",
  prezzo_economico: "Prezzo e informazioni economiche",
  situazione_giuridica: "Situazione giuridica e disponibilità",
  conformita_urbanistica_catastale: "Conformità urbanistica e catastale",
  condizioni_tecniche: "Condizioni tecniche",
  efficienza_energetica: "Efficienza energetica",
  condominio: "Condominio",
  liquidita_rivendibilita: "Liquidità e futura rivendibilità",
  completezza_documentazione: "Completezza della documentazione",
};

export const CATEGORY_ORDER: CategoryKey[] = Object.keys(CATEGORY_LABELS) as CategoryKey[];
