import type { BrandGridKey } from "../types";

// Une bande de taille propre à une marque : borne haute de mesure -> label affiché.
export interface BrandBand {
  maxValue: number;
  label: string;
}

export interface Brand {
  id: string;
  label: string;
  // Une marque n'expose que les catégories où elle a une grille propre. La mesure
  // lue, ses bornes et l'écart de chaque coupe viennent de la catégorie (registry.ts).
  grids: Partial<Record<BrandGridKey, BrandBand[]>>;
}

export interface BrandSizeResult {
  label: string;
  nearThreshold?: { size: string; direction: "down" | "up" };
}
