import { fitsOf, type EstimateContext, type SizeCategoryDef } from "./category";
import { FIT_LABELS, nearestFit, type FitKey } from "./fits";
import { readMeasure } from "./measures";
import { estimateForBrand } from "./brands/estimate";
import type { Brand } from "./brands";
import type { FitChip, SizeBadge } from "./components/SizeCard";
import type { SizeEstimate, SizeSystem } from "./types";

export interface CardContext extends EstimateContext {
  fit: FitKey;
  system: SizeSystem;
  brand: Brand | null;
}

export interface CardModel {
  mainValue: string | null;
  badge: SizeBadge | null;
  conversions?: string;
  note?: string;
  alert?: string;
  fits?: FitChip[];
  emptyLabel: string;
}

export function pick(est: SizeEstimate, system: SizeSystem): string {
  return (system === "us" ? est.us : system === "uk" ? est.uk : est.eu) ?? est.eu;
}

function secondaryConversions(est: SizeEstimate, system: SizeSystem): string | undefined {
  const parts: string[] = [];
  const shown = pick(est, system);
  if (system !== "eu" && est.eu !== shown) parts.push(`EU ${est.eu}`);
  const us = system !== "us" && est.us && est.us !== shown ? est.us : undefined;
  const uk = system !== "uk" && est.uk && est.uk !== shown ? est.uk : undefined;
  if (us && us === uk) parts.push(`US/UK ${us}`);
  else {
    if (us) parts.push(`US ${us}`);
    if (uk) parts.push(`UK ${uk}`);
  }
  if (est.extra) parts.push(est.extra);
  return parts.length ? parts.join(", ") : undefined;
}

function between(size: string | undefined): string | undefined {
  return size ? `entre deux, le ${size} peut aussi convenir` : undefined;
}

// La coupe que la catégorie applique : la coupe choisie, sinon la plus proche
// qu'elle propose ; null pour une catégorie sans coupe (col, pointure, accessoires).
export function fitUsed(def: SizeCategoryDef, wanted: FitKey): FitKey | null {
  return nearestFit(wanted, fitsOf(def));
}

function fitNote(def: SizeCategoryDef, wanted: FitKey): string | undefined {
  const used = fitUsed(def, wanted);
  return used && used !== wanted
    ? `coupe ${FIT_LABELS[used].toLowerCase()}, la plus proche`
    : undefined;
}

function joinNotes(...notes: (string | undefined)[]): string | undefined {
  const kept = notes.filter((n): n is string => !!n);
  return kept.length ? kept.join(" · ") : undefined;
}

function chips(
  def: SizeCategoryDef,
  ctx: CardContext,
  valueAt: (fit: FitKey) => string | null
): FitChip[] | undefined {
  const fits = fitsOf(def);
  if (fits.length === 0) return undefined;
  const active = fitUsed(def, ctx.fit);
  return fits.map((key) => ({
    key,
    label: FIT_LABELS[key],
    value: valueAt(key),
    active: key === active,
  }));
}

function missingNote(def: SizeCategoryDef, ctx: CardContext): string | undefined {
  if (def.reading && readMeasure(ctx.inputs, def.reading.measure) == null) {
    return `Il manque le ${def.reading.measure.label} pour l'estimer`;
  }
  return def.missing?.(ctx) ?? undefined;
}

function brandModel(def: SizeCategoryDef, brand: Brand, ctx: CardContext): CardModel {
  if (!def.brandGrid || !brand.grids[def.brandGrid]) {
    return { mainValue: null, badge: null, emptyLabel: `Pas de grille ${brand.label}` };
  }
  const est = estimateForBrand(brand, def, ctx, fitUsed(def, ctx.fit));
  if (!est) {
    return { mainValue: null, badge: null, emptyLabel: "-", note: missingNote(def, ctx) };
  }
  return {
    mainValue: est.label,
    badge: "estimé",
    alert: between(est.nearThreshold?.size),
    note: joinNotes(`taille ${brand.label}`, fitNote(def, ctx.fit)),
    fits: chips(def, ctx, (fit) => estimateForBrand(brand, def, ctx, fit)?.label ?? null),
    emptyLabel: "-",
  };
}

function sourceNote(def: SizeCategoryDef, ctx: CardContext): string | undefined {
  if (!def.reading) return undefined;
  const value = readMeasure(ctx.inputs, def.reading.measure);
  return value != null ? `d'après ${def.reading.measure.label}, ${value} cm` : undefined;
}

export function buildCardModel(def: SizeCategoryDef, ctx: CardContext): CardModel {
  // Une catégorie sans grille de marque (accessoires, pointure) ne dépend pas de la marque.
  if (ctx.brand && def.brandGrid) return brandModel(def, ctx.brand, ctx);

  const override = ctx.sizes?.find((s) => s.category === def.key && s.source !== "estimated");
  const used = fitUsed(def, ctx.fit);
  const est = def.estimate(ctx, used);
  const valueAt = (fit: FitKey) => {
    const e = def.estimate(ctx, fit);
    return e ? pick(e, ctx.system) : null;
  };

  if (def.manual) {
    if (!override || !est) {
      return { mainValue: null, badge: null, emptyLabel: "Renseigner la pointure" };
    }
    return {
      mainValue: pick(est, ctx.system),
      badge: "saisi",
      conversions: secondaryConversions(est, ctx.system),
      note: "pointure renseignée",
      emptyLabel: "Renseigner la pointure",
    };
  }

  if (override && !ctx.brand) {
    return {
      mainValue: override.value,
      badge: "votre taille",
      note: est ? `calcul : ${pick(est, ctx.system)}` : undefined,
      fits: chips(def, ctx, valueAt),
      emptyLabel: "Saisir ta taille",
    };
  }
  if (est) {
    return {
      mainValue: pick(est, ctx.system),
      badge: "estimé",
      conversions: secondaryConversions(est, ctx.system),
      alert: between(est.nearThreshold?.size),
      note: joinNotes(sourceNote(def, ctx), fitNote(def, ctx.fit), def.missing?.(ctx) ?? undefined),
      fits: chips(def, ctx, valueAt),
      emptyLabel: "Saisir ta taille",
    };
  }
  return {
    mainValue: null,
    badge: null,
    emptyLabel: "Saisir ta taille",
    note: missingNote(def, ctx),
  };
}

// Ce que l'écran persiste dans clothing_sizes (source 'estimated') pour la carte
// d'identité et son PDF : la taille de la coupe choisie, coupe nommée.
export function estimatedEntries(
  defs: readonly SizeCategoryDef[],
  ctx: EstimateContext,
  fit: FitKey
): { category: string; value: string }[] {
  return defs.flatMap((def) => {
    if (def.manual) return [];
    const used = fitUsed(def, fit);
    const est = def.estimate(ctx, used);
    if (!est) return [];
    const value = used ? `${est.eu} (${FIT_LABELS[used].toLowerCase()})` : est.eu;
    return [{ category: def.key, value }];
  });
}
