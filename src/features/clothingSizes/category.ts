import { FIT_KEYS, type FitKey } from "./fits";
import type { MeasureRef } from "./measures";
import type { ResolveOpts } from "./sizing/opts";
import type {
  BrandGridKey,
  CategoryKey,
  ClothingInputs,
  ClothingSize,
  GroupKey,
  SizeEstimate,
} from "./types";

export interface EstimateContext {
  inputs: ClothingInputs | undefined;
  sizes: ClothingSize[] | undefined;
}

// Lecture d'une grille : la mesure du corps, ses bornes plausibles, la marge
// « entre deux tailles », et l'écart de chaque coupe en cm (aisance de la coupe
// moins aisance de la coupe classique), ajouté à la mesure avant de lire la grille.
export interface GridReading {
  measure: MeasureRef;
  opts: ResolveOpts;
  fitDeltas?: Partial<Record<FitKey, number>>;
}

export interface SizeCategoryDef {
  key: CategoryKey;
  label: string;
  hint?: string;
  group: GroupKey;
  order: number;
  example: string;
  // Valeur saisie par l'utilisateur (pointure) plutôt qu'estimée.
  manual?: boolean;
  reading?: GridReading;
  brandGrid?: BrandGridKey;
  // Ce qu'il manque pour estimer, quand la mesure principale n'est pas en cause.
  missing?: (ctx: EstimateContext) => string | null;
  estimate: (ctx: EstimateContext, fit: FitKey | null) => SizeEstimate | null;
}

export function fitsOf(def: SizeCategoryDef): FitKey[] {
  const deltas = def.reading?.fitDeltas;
  return deltas ? FIT_KEYS.filter((f) => deltas[f] !== undefined) : [];
}

export function deltaOf(reading: GridReading, fit: FitKey | null): number {
  if (fit == null) return 0;
  return reading.fitDeltas?.[fit] ?? 0;
}
