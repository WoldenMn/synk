import raw from "./categories.json";
import { deltaOf, type EstimateContext, type GridReading, type SizeCategoryDef } from "./category";
import type { FitKey } from "./fits";
import { MEASURES, readMeasure } from "./measures";
import { frNumber, parseNumber, resolveBand, resolveBandIndex, shoeConversion } from "./sizing";
import {
  JACKET_BANDS,
  PANTS_WAIST_BANDS,
  SHIRT_BANDS,
  TOP_BANDS,
  type SizeBand,
} from "./sizing/tables";
import {
  BELT_ALLOWANCE_CM,
  BELT_BANDS,
  GLOVE_BANDS,
  HAT_ALPHA_BANDS,
  JOGGERS_HIP_BANDS,
  JOGGERS_WAIST_BANDS,
  NEW_ERA_BANDS,
  SOCK_BANDS,
} from "./sizing/accessories";
import {
  BELT_FIT_DELTAS,
  BRACELET_FIT_DELTAS,
  JACKET_FIT_DELTAS,
  JOGGERS_FIT_DELTAS,
  PANTS_LENGTH_DELTAS,
  PANTS_WAIST_DELTAS,
  TOP_FIT_DELTAS,
  withLayering,
} from "./sizing/fitDeltas";
import type { CategoryKey, GroupKey, SizeEstimate } from "./types";

// Le registre unique des tailles : chaque catégorie y déclare sa mesure, sa grille,
// ses coupes et sa grille de marque. L'écran, la persistance, la carte d'identité
// et son PDF (libellés via categories.json) lisent tous d'ici.

export const GROUPS = raw.groups as { id: GroupKey; label: string }[];

type Meta = Pick<SizeCategoryDef, "key" | "label" | "hint" | "group" | "order">;

function meta(key: CategoryKey): Meta {
  const m = raw.categories.find((c) => c.key === key);
  if (!m) throw new Error(`catégorie absente de categories.json : ${key}`);
  return { key, label: m.label, hint: m.hint, group: m.group as GroupKey, order: m.order };
}

function measured(ctx: EstimateContext, reading: GridReading): number | null {
  return readMeasure(ctx.inputs, reading.measure);
}

function grid(reading: GridReading, bands: SizeBand[]) {
  return (ctx: EstimateContext, fit: FitKey | null): SizeEstimate | null =>
    resolveBand(measured(ctx, reading), bands, reading.opts, deltaOf(reading, fit));
}

function manualValue(ctx: EstimateContext, key: CategoryKey): string | undefined {
  return ctx.sizes?.find((s) => s.category === key && s.source !== "estimated")?.value;
}

const TOP: GridReading = {
  measure: MEASURES.chest,
  opts: { min: 70, max: 140, margin: 2 },
  fitDeltas: TOP_FIT_DELTAS,
};

const COAT: GridReading = { ...TOP, fitDeltas: withLayering(TOP_FIT_DELTAS) };

const SHIRT: GridReading = { measure: MEASURES.neck, opts: { min: 33, max: 50, margin: 0.5 } };

const JACKET: GridReading = {
  measure: MEASURES.chest,
  opts: { min: 70, max: 140, margin: 1 },
  fitDeltas: JACKET_FIT_DELTAS,
};

const PANTS: GridReading = {
  measure: MEASURES.waist,
  opts: { min: 55, max: 140, margin: 1.5 },
  fitDeltas: PANTS_WAIST_DELTAS,
};

const JOGGERS: GridReading = {
  measure: MEASURES.waist,
  opts: { min: 55, max: 140, margin: 2 },
  fitDeltas: JOGGERS_FIT_DELTAS,
};

const BELT: GridReading = {
  measure: MEASURES.waist,
  opts: { min: 55, max: 115 - BELT_ALLOWANCE_CM, margin: 0 },
  fitDeltas: BELT_FIT_DELTAS,
};

const HAT: GridReading = { measure: MEASURES.head, opts: { min: 45, max: 70, margin: 0 } };

const BRACELET: GridReading = {
  measure: MEASURES.wrist,
  opts: { min: 10, max: 30, margin: 0 },
  fitDeltas: BRACELET_FIT_DELTAS,
};

const GLOVES: GridReading = { measure: MEASURES.hand, opts: { min: 15, max: 35, margin: 0.3 } };

const INSEAM_RANGE = { min: 60, max: 100 };

function estimatePants(ctx: EstimateContext, fit: FitKey | null): SizeEstimate | null {
  const base = grid(PANTS, PANTS_WAIST_BANDS)(ctx, fit);
  if (!base) return null;
  const inseam = readMeasure(ctx.inputs, MEASURES.inseam);
  if (inseam != null && inseam >= INSEAM_RANGE.min && inseam <= INSEAM_RANGE.max) {
    const length = Math.round((inseam + (fit ? (PANTS_LENGTH_DELTAS[fit] ?? 0) : 0)) / 2.54);
    base.us = `${base.us} L${length}`;
    base.uk = base.us;
  }
  return base;
}

function estimateJoggers(ctx: EstimateContext, fit: FitKey | null): SizeEstimate | null {
  const shift = deltaOf(JOGGERS, fit);
  const byWaist = resolveBandIndex(
    measured(ctx, JOGGERS),
    JOGGERS_WAIST_BANDS,
    JOGGERS.opts,
    shift
  );
  if (!byWaist) return null;
  const hips = readMeasure(ctx.inputs, MEASURES.hips);
  const byHips = resolveBandIndex(hips, JOGGERS_HIP_BANDS, { min: 60, max: 200, margin: 2 }, shift);
  if (byHips && byHips.idx > byWaist.idx) {
    return { eu: byHips.band.eu, extra: `les hanches (${frNumber(hips ?? 0)} cm) l'emportent` };
  }
  const est: SizeEstimate = { eu: byWaist.band.eu };
  if (byWaist.near)
    est.nearThreshold = { size: byWaist.near.band.eu, direction: byWaist.near.direction };
  return est;
}

function estimateBelt(ctx: EstimateContext, fit: FitKey | null): SizeEstimate | null {
  return resolveBand(
    measured(ctx, BELT),
    BELT_BANDS,
    BELT.opts,
    BELT_ALLOWANCE_CM + deltaOf(BELT, fit)
  );
}

function estimateHat(ctx: EstimateContext): SizeEstimate | null {
  const head = measured(ctx, HAT);
  if (head == null || head < HAT.opts.min || head > HAT.opts.max) return null;
  const eu = Math.ceil(head);
  const alpha = resolveBand(eu, HAT_ALPHA_BANDS, HAT.opts);
  const newEra = resolveBand(head, NEW_ERA_BANDS, HAT.opts);
  return { eu: String(eu), us: newEra?.eu, extra: alpha ? `taille ${alpha.eu}` : undefined };
}

function estimateBracelet(ctx: EstimateContext, fit: FitKey | null): SizeEstimate | null {
  const wrist = measured(ctx, BRACELET);
  if (wrist == null || wrist < BRACELET.opts.min || wrist > BRACELET.opts.max) return null;
  return { eu: `${frNumber(wrist + deltaOf(BRACELET, fit))} cm` };
}

function estimateGloves(ctx: EstimateContext): SizeEstimate | null {
  const est = resolveBand(measured(ctx, GLOVES), GLOVE_BANDS, GLOVES.opts);
  const hand = measured(ctx, GLOVES);
  if (!est || hand == null) return null;
  const numeric = String(Math.round((hand / 2.54) * 2) / 2);
  return { ...est, us: numeric, uk: numeric };
}

function estimateShoes(ctx: EstimateContext): SizeEstimate | null {
  const value = manualValue(ctx, "shoes");
  if (!value) return null;
  const conv = shoeConversion(value);
  return { eu: value, us: conv?.us, uk: conv?.uk };
}

function estimateSocks(ctx: EstimateContext): SizeEstimate | null {
  const shoe = parseNumber(manualValue(ctx, "shoes"));
  return resolveBand(shoe, SOCK_BANDS, { min: 30, max: 55, margin: 0 });
}

export const CATEGORIES: readonly SizeCategoryDef[] = [
  { ...meta("top"), example: "L", reading: TOP, brandGrid: "top", estimate: grid(TOP, TOP_BANDS) },
  {
    ...meta("coat"),
    example: "L",
    reading: COAT,
    brandGrid: "top",
    estimate: grid(COAT, TOP_BANDS),
  },
  {
    ...meta("shirt"),
    example: "40",
    reading: SHIRT,
    brandGrid: "shirt",
    estimate: grid(SHIRT, SHIRT_BANDS),
  },
  {
    ...meta("jacket"),
    example: "50",
    reading: JACKET,
    brandGrid: "jacket",
    estimate: grid(JACKET, JACKET_BANDS),
  },
  {
    ...meta("pants"),
    example: "W34 L32",
    reading: PANTS,
    brandGrid: "pants",
    missing: (ctx) =>
      readMeasure(ctx.inputs, MEASURES.inseam) == null
        ? "ajoute l'entrejambe pour la longueur L"
        : null,
    estimate: estimatePants,
  },
  { ...meta("joggers"), example: "M", reading: JOGGERS, estimate: estimateJoggers },
  { ...meta("belt"), example: "95", reading: BELT, estimate: estimateBelt },
  { ...meta("hat"), example: "57", reading: HAT, estimate: estimateHat },
  { ...meta("bracelet"), example: "19,5 cm", reading: BRACELET, estimate: estimateBracelet },
  { ...meta("gloves"), example: "M", reading: GLOVES, estimate: estimateGloves },
  { ...meta("shoes"), example: "43", manual: true, estimate: estimateShoes },
  {
    ...meta("socks"),
    example: "43-46",
    missing: (ctx) => (manualValue(ctx, "shoes") ? null : "Renseigne ta pointure pour l'estimer"),
    estimate: estimateSocks,
  },
];

export function categoryOf(key: string): SizeCategoryDef | undefined {
  return CATEGORIES.find((c) => c.key === key);
}
