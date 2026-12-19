import type { SizeEstimate } from "../types";
import { SHOE_CONVERSIONS, type SizeBand } from "./tables";
import type { ResolveOpts } from "./opts";

interface BandRef {
  maxValue: number;
}

export interface ResolvedBand<B extends BandRef = BandRef> {
  idx: number;
  band: B;
  near: { idx: number; band: B; direction: "down" | "up" } | null;
}

// Cœur générique : choisit l'index de bande et détecte la proximité d'un seuil.
// Les bornes plausibles portent sur la mesure du corps ; l'écart de coupe
// (`shift`) s'ajoute ensuite, avant la lecture de la grille. Partagé entre la
// grille générique (SizeBand) et la grille de marque (BrandBand).
export function resolveBandIndex<B extends BandRef>(
  value: number | null,
  bands: B[],
  opts: ResolveOpts,
  shift = 0
): ResolvedBand<B> | null {
  if (value == null || Number.isNaN(value) || value < opts.min || value > opts.max) {
    return null;
  }
  const v = value + shift;
  let idx = bands.findIndex((b) => v <= b.maxValue);
  if (idx === -1) idx = bands.length - 1;
  const band = bands[idx];
  if (band === undefined) return null;
  const upper = bands[idx + 1];
  const lower = bands[idx - 1];

  let near: ResolvedBand<B>["near"] = null;
  if (upper !== undefined && band.maxValue - v <= opts.margin) {
    near = { idx: idx + 1, band: upper, direction: "up" };
  } else if (lower !== undefined && v - lower.maxValue <= opts.margin) {
    near = { idx: idx - 1, band: lower, direction: "down" };
  }
  return { idx, band, near };
}

export function resolveBand(
  value: number | null,
  bands: SizeBand[],
  opts: ResolveOpts,
  shift = 0
): SizeEstimate | null {
  const res = resolveBandIndex(value, bands, opts, shift);
  if (!res) return null;
  const est: SizeEstimate = { eu: res.band.eu };
  if (res.band.us) est.us = res.band.us;
  if (res.band.uk) est.uk = res.band.uk;
  if (res.near) {
    est.nearThreshold = { size: res.near.band.eu, direction: res.near.direction };
  }
  return est;
}

export function shoeConversion(eu: string): { us: string; uk: string } | undefined {
  return SHOE_CONVERSIONS[eu];
}

// Nombre saisi ou mesuré, écrit à la française (19,5).
export function frNumber(n: number): string {
  return String(Math.round(n * 10) / 10).replace(".", ",");
}

// Valeur saisie (pointure « 43 », « 43,5 ») lue comme un nombre.
export function parseNumber(text: string | undefined): number | null {
  if (text == null) return null;
  const n = Number.parseFloat(text.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
