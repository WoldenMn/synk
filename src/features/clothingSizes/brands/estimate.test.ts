import { describe, it, expect } from "vitest";
import { estimateForBrand } from "./estimate";
import { categoryOf } from "../registry";
import type { Brand } from "./types";
import type { ClothingInputs } from "../types";
import { defined } from "@/test-utils/defined";

const FIXTURE: Brand = {
  id: "fixture",
  label: "Fixture",
  grids: {
    top: [
      { maxValue: 96, label: "S" },
      { maxValue: 104, label: "M" },
      { maxValue: 112, label: "L" },
    ],
    pants: [
      { maxValue: 79, label: "30" },
      { maxValue: 84, label: "32" },
      { maxValue: 89, label: "34" },
    ],
  },
};

const top = defined(categoryOf("top"));
const ctx = (inputs: ClothingInputs) => ({ inputs, sizes: [] });

describe("estimateForBrand", () => {
  it("poitrine au centre d'un palier -> label sans alerte", () => {
    const r = estimateForBrand(FIXTURE, top, ctx({ chest: 100 }), "classique");
    expect(r?.label).toBe("M");
    expect(r?.nearThreshold).toBeUndefined();
  });

  it("poitrine proche du seuil haut -> alerte vers le dessus", () => {
    const r = estimateForBrand(FIXTURE, top, ctx({ chest: 103 }), "classique");
    expect(r?.label).toBe("M");
    expect(r?.nearThreshold).toEqual({ size: "L", direction: "up" });
  });

  it("la coupe se lit sur la grille de la marque", () => {
    expect(estimateForBrand(FIXTURE, top, ctx({ chest: 100 }), "oversize")?.label).toBe("L");
  });

  it("pantalon utilise le tour de taille", () => {
    const r = estimateForBrand(
      FIXTURE,
      defined(categoryOf("pants")),
      ctx({ waist: 82 }),
      "classique"
    );
    expect(r?.label).toBe("32");
  });

  it("catégorie absente de la marque -> null", () => {
    expect(
      estimateForBrand(FIXTURE, defined(categoryOf("shirt")), ctx({ neck: 40 }), null)
    ).toBeNull();
  });

  it("mesure manquante -> null", () => {
    expect(estimateForBrand(FIXTURE, top, ctx({}), "classique")).toBeNull();
  });
});
