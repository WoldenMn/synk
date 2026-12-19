import { describe, it, expect } from "vitest";
import { frNumber, parseNumber, resolveBand, resolveBandIndex, shoeConversion } from "./index";

describe("resolveBandIndex", () => {
  const opts = { min: 0, max: 200, margin: 2 };
  const bands = [{ maxValue: 90 }, { maxValue: 100 }, { maxValue: 110 }];

  it("une liste de paliers vide ne donne rien au lieu de lever une erreur", () => {
    expect(resolveBandIndex(95, [], opts)).toBeNull();
  });

  it("rend le palier retenu et le palier voisin quand le seuil est proche", () => {
    const res = resolveBandIndex(99, bands, opts);
    expect(res?.idx).toBe(1);
    expect(res?.band).toBe(bands[1]);
    expect(res?.near).toEqual({ idx: 2, band: bands[2], direction: "up" });
    const low = resolveBandIndex(91, bands, opts);
    expect(low?.near).toEqual({ idx: 0, band: bands[0], direction: "down" });
  });

  it("sans seuil proche, pas de voisin", () => {
    expect(resolveBandIndex(95, bands, opts)?.near).toBeNull();
  });

  it("l'écart de coupe s'ajoute après le contrôle des bornes de la mesure", () => {
    const tight = { min: 0, max: 100, margin: 0 };
    expect(resolveBandIndex(95, bands, tight, 10)?.idx).toBe(2);
    expect(resolveBandIndex(101, bands, tight, -10)).toBeNull();
  });
});

describe("resolveBand", () => {
  it("ne recopie pas une conversion absente de la grille", () => {
    const est = resolveBand(50, [{ maxValue: 999, eu: "M" }], { min: 0, max: 100, margin: 0 });
    expect(est).toEqual({ eu: "M" });
  });
});

describe("shoeConversion", () => {
  it("convertit une pointure EU connue", () => {
    expect(shoeConversion("43")).toEqual({ us: "9.5", uk: "9" });
  });
  it("pointure inconnue -> undefined", () => {
    expect(shoeConversion("99")).toBeUndefined();
  });
});

describe("nombres à la française", () => {
  it("écrit une décimale avec une virgule", () => {
    expect(frNumber(19.5)).toBe("19,5");
    expect(frNumber(19)).toBe("19");
  });
  it("lit une saisie avec virgule ou point", () => {
    expect(parseNumber("42,5")).toBe(42.5);
    expect(parseNumber("43")).toBe(43);
    expect(parseNumber("pointure")).toBeNull();
    expect(parseNumber(undefined)).toBeNull();
  });
});
