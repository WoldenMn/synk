import { resolveBandIndex } from "../sizing";
import { deltaOf, type EstimateContext, type SizeCategoryDef } from "../category";
import { readMeasure } from "../measures";
import type { FitKey } from "../fits";
import type { Brand, BrandSizeResult } from "./types";

// La grille de la marque se lit comme la grille générique : même mesure, mêmes
// bornes, même écart de coupe (registry.ts), seule la table change.
export function estimateForBrand(
  brand: Brand,
  def: SizeCategoryDef,
  ctx: EstimateContext,
  fit: FitKey | null
): BrandSizeResult | null {
  const bands = def.brandGrid ? brand.grids[def.brandGrid] : undefined;
  if (!bands || bands.length === 0 || !def.reading) return null;

  const value = readMeasure(ctx.inputs, def.reading.measure);
  if (value == null) return null;
  const res = resolveBandIndex(value, bands, def.reading.opts, deltaOf(def.reading, fit));
  if (!res) return null;

  const result: BrandSizeResult = { label: res.band.label };
  if (res.near) {
    result.nearThreshold = { size: res.near.band.label, direction: res.near.direction };
  }
  return result;
}
