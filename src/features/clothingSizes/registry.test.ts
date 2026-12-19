import { describe, it, expect } from "vitest";
import raw from "./categories.json";
import { CATEGORIES, GROUPS, categoryOf } from "./registry";
import { fitsOf, type EstimateContext } from "./category";
import type { FitKey } from "./fits";
import type { ClothingSize, SizeEstimate } from "./types";
import { defined } from "@/test-utils/defined";

const at = (
  key: string,
  inputs: Record<string, number>,
  fit: FitKey | null = "classique",
  sizes: ClothingSize[] = []
): SizeEstimate | null =>
  defined(categoryOf(key)).estimate({ inputs, sizes } satisfies EstimateContext, fit);

const shoes = (value: string, source: ClothingSize["source"] = "manual"): ClothingSize[] => [
  { category: "shoes", value, source, updated_at: "" },
];

describe("registre des tailles", () => {
  it("suit categories.json, clé par clé et dans l'ordre", () => {
    expect(CATEGORIES.map((c) => c.key)).toEqual(
      [...raw.categories].sort((a, b) => a.order - b.order).map((c) => c.key)
    );
  });

  it("chaque groupe a au moins une catégorie et chaque catégorie un groupe connu", () => {
    for (const g of GROUPS) expect(CATEGORIES.some((c) => c.group === g.id)).toBe(true);
    for (const c of CATEGORIES) expect(GROUPS.some((g) => g.id === c.group)).toBe(true);
  });

  it("une catégorie à coupes garde la coupe classique comme repère", () => {
    for (const c of CATEGORIES) {
      const fits = fitsOf(c);
      if (fits.length > 0) expect(fits).toContain("classique");
    }
  });
});

describe("haut et blouson", () => {
  it("une taille par coupe, oversize une au-dessus, baggy deux", () => {
    expect(at("top", { chest: 98 }, "ajustee")?.eu).toBe("S");
    expect(at("top", { chest: 98 })?.eu).toBe("M");
    expect(at("top", { chest: 98 }, "ample")?.eu).toBe("M");
    expect(at("top", { chest: 98 }, "oversize")?.eu).toBe("L");
    expect(at("top", { chest: 98 }, "baggy")?.eu).toBe("XL");
  });

  it("le blouson compte le sweat porté dessous", () => {
    expect(at("coat", { chest: 98 })?.eu).toBe("M");
    expect(at("coat", { chest: 100 })?.eu).toBe("L");
  });

  it("poitrine manquante -> rien", () => {
    expect(at("top", {})).toBeNull();
  });
});

describe("veste de costume", () => {
  it("palier EN 13402 et alerte entre deux tailles", () => {
    expect(at("jacket", { chest: 100 })).toMatchObject({ eu: "50" });
    expect(at("jacket", { chest: 100 })?.nearThreshold).toBeUndefined();
    expect(at("jacket", { chest: 98 })?.nearThreshold).toEqual({ size: "50", direction: "up" });
    expect(at("jacket", { chest: 91 })?.nearThreshold).toEqual({ size: "44", direction: "down" });
  });

  it("pas de baggy en tailleur : la coupe la plus proche est ample", () => {
    expect(fitsOf(defined(categoryOf("jacket")))).toEqual(["ajustee", "classique", "ample"]);
  });
});

describe("chemise", () => {
  it("le col suit le tour de cou, sans coupe", () => {
    expect(at("shirt", { neck: 40 }, null)?.eu).toBe("40");
    expect(fitsOf(defined(categoryOf("shirt")))).toEqual([]);
  });
});

describe("pantalon", () => {
  it("W et L depuis la taille et l'entrejambe", () => {
    expect(at("pants", { waist: 86, inseam: 80 })).toMatchObject({ eu: "44", us: "W34 L31" });
  });

  it("baggy : porté bas, une taille de plus et une longueur qui empile", () => {
    expect(at("pants", { waist: 86, inseam: 80 }, "baggy")).toMatchObject({
      eu: "46",
      us: "W36 L33",
    });
  });

  it("sans entrejambe : le W seul, et la carte le demande", () => {
    expect(at("pants", { waist: 86 })?.us).toBe("W34");
    expect(defined(categoryOf("pants")).missing?.({ inputs: { waist: 86 }, sizes: [] })).toMatch(
      /entrejambe/
    );
  });
});

describe("jogging et short", () => {
  it("grille Nike par la taille", () => {
    expect(at("joggers", { waist: 86, hips: 100 })?.eu).toBe("M");
  });
  it("les hanches l'emportent quand elles demandent plus grand", () => {
    const est = at("joggers", { waist: 86, hips: 106 });
    expect(est?.eu).toBe("L");
    expect(est?.extra).toContain("hanches");
  });
});

describe("ceinture", () => {
  it("taille + 5 cm, arrondie à la taille au-dessus, UK/US = pantalon + 2", () => {
    expect(at("belt", { waist: 86 })).toMatchObject({ eu: "95", us: "36" });
    expect(at("belt", { waist: 86 }, "baggy")).toMatchObject({ eu: "100", us: "38" });
  });
});

describe("casquette et bonnet", () => {
  it("tour de tête arrondi au cm, New Era et lettre", () => {
    expect(at("hat", { head: 56 }, null)).toMatchObject({
      eu: "56",
      us: "7 1/8",
      extra: "taille S",
    });
    expect(at("hat", { head: 57.2 }, null)).toMatchObject({
      eu: "58",
      us: "7 1/4",
      extra: "taille M",
    });
  });
});

describe("bracelet", () => {
  it("le jeu au poignet suit la coupe", () => {
    expect(at("bracelet", { wrist_left: 18 }, "ajustee")?.eu).toBe("19 cm");
    expect(at("bracelet", { wrist_left: 18, wrist_right: 17 })?.eu).toBe("19,5 cm");
    expect(at("bracelet", { wrist_right: 18 }, "ample")?.eu).toBe("20,5 cm");
  });
});

describe("gants", () => {
  it("lettre Nike et taille numérique en pouces", () => {
    expect(at("gloves", { hand_left: 21 }, null)).toMatchObject({ eu: "M", us: "8.5" });
  });
  it("tour de main manquant -> rien", () => {
    expect(at("gloves", {}, null)).toBeNull();
  });
});

describe("chaussures et chaussettes", () => {
  it("la pointure saisie et ses conversions", () => {
    expect(at("shoes", {}, null, shoes("43"))).toMatchObject({ eu: "43", us: "9.5", uk: "9" });
  });
  it("une ligne estimée n'est pas une pointure saisie", () => {
    expect(at("shoes", {}, null, shoes("43", "estimated"))).toBeNull();
  });
  it("les chaussettes suivent la pointure", () => {
    expect(at("socks", {}, null, shoes("43"))?.eu).toBe("43-46");
    expect(at("socks", {}, null, shoes("42,5"))?.eu).toBe("39-42");
    expect(at("socks", {}, null)).toBeNull();
  });
});
