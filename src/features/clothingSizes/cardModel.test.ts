import { describe, it, expect } from "vitest";
import { buildCardModel, estimatedEntries, type CardContext } from "./cardModel";
import { deltaOf, type SizeCategoryDef } from "./category";
import { readMeasure } from "./measures";
import type { Brand } from "./brands";
import type { ClothingSize } from "./types";

const BANDS = [
  { maxValue: 96, eu: "S" },
  { maxValue: 104, eu: "M" },
  { maxValue: 112, eu: "L" },
  { maxValue: 999, eu: "XL" },
];

const TOP: SizeCategoryDef = {
  key: "top",
  label: "Haut",
  group: "hauts",
  order: 1,
  example: "L",
  brandGrid: "top",
  reading: {
    measure: { slugs: ["chest"], label: "tour de poitrine" },
    opts: { min: 70, max: 140, margin: 2 },
    fitDeltas: { classique: 0, ample: 8, baggy: 16 },
  },
  estimate(ctx, fit) {
    const reading = this.reading!;
    const v = readMeasure(ctx.inputs, reading.measure);
    if (v == null) return null;
    const shifted = v + deltaOf(reading, fit);
    const band = BANDS.find((b) => shifted <= b.maxValue);
    return band ? { eu: band.eu } : null;
  },
};

const HAT: SizeCategoryDef = {
  key: "hat",
  label: "Casquette",
  group: "accessoires",
  order: 8,
  example: "57",
  reading: {
    measure: { slugs: ["head"], label: "tour de tête" },
    opts: { min: 45, max: 70, margin: 0 },
  },
  estimate: (ctx) => (ctx.inputs?.head ? { eu: String(ctx.inputs.head) } : null),
};

const BRAND: Brand = {
  id: "b",
  label: "Marque",
  grids: {
    top: [
      { maxValue: 100, label: "M" },
      { maxValue: 999, label: "L" },
    ],
  },
};

const ctx = (over: Partial<CardContext> = {}): CardContext => ({
  inputs: { chest: 98, head: 57 },
  sizes: [],
  fit: "classique",
  system: "eu",
  brand: null,
  ...over,
});

describe("buildCardModel", () => {
  it("rend la taille de la coupe choisie et une puce par coupe", () => {
    const m = buildCardModel(TOP, ctx({ fit: "ample" }));
    expect(m.mainValue).toBe("L");
    expect(m.fits?.map((f) => `${f.label} ${f.value}`)).toEqual([
      "Classique M",
      "Ample L",
      "Baggy XL",
    ]);
    expect(m.fits?.find((f) => f.active)?.key).toBe("ample");
  });

  it("coupe absente de la catégorie -> la plus proche, dite dans la note", () => {
    const m = buildCardModel(TOP, ctx({ fit: "oversize" }));
    expect(m.mainValue).toBe("XL");
    expect(m.note).toContain("coupe baggy, la plus proche");
  });

  it("une ligne estimée n'est pas « votre taille » (bug d'avant la 3.3.0)", () => {
    const sizes: ClothingSize[] = [
      { category: "top", value: "S", source: "estimated", updated_at: "" },
    ];
    const m = buildCardModel(TOP, ctx({ sizes }));
    expect(m.badge).toBe("estimé");
    expect(m.mainValue).toBe("M");
  });

  it("une correction de l'utilisateur prime et garde les puces de coupe", () => {
    const sizes: ClothingSize[] = [
      { category: "top", value: "XL", source: "override", updated_at: "" },
    ];
    const m = buildCardModel(TOP, ctx({ sizes }));
    expect(m.mainValue).toBe("XL");
    expect(m.badge).toBe("votre taille");
    expect(m.note).toBe("calcul : M");
    expect(m.fits).toHaveLength(3);
  });

  it("mesure manquante -> la carte nomme la mesure à prendre", () => {
    const m = buildCardModel(TOP, ctx({ inputs: {} }));
    expect(m.mainValue).toBeNull();
    expect(m.note).toBe("Il manque le tour de poitrine pour l'estimer");
  });

  it("mode marque : grille de la marque, coupe appliquée", () => {
    expect(buildCardModel(TOP, ctx({ brand: BRAND })).mainValue).toBe("M");
    expect(buildCardModel(TOP, ctx({ brand: BRAND, fit: "ample" })).mainValue).toBe("L");
  });

  it("mode marque : un accessoire garde sa taille générique", () => {
    expect(buildCardModel(HAT, ctx({ brand: BRAND })).mainValue).toBe("57");
  });

  it("mode marque sans grille pour la catégorie -> dit l'absence", () => {
    const shirt: SizeCategoryDef = { ...TOP, key: "shirt", brandGrid: "shirt" };
    expect(buildCardModel(shirt, ctx({ brand: BRAND })).emptyLabel).toBe("Pas de grille Marque");
  });
});

describe("estimatedEntries", () => {
  it("persiste la taille de la coupe choisie, coupe nommée, et les tailles sans coupe telles quelles", () => {
    expect(
      estimatedEntries([TOP, HAT], { inputs: { chest: 98, head: 57 }, sizes: [] }, "ample")
    ).toEqual([
      { category: "top", value: "L (ample)" },
      { category: "hat", value: "57" },
    ]);
  });
});
