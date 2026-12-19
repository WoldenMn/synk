import { describe, it, expect } from "vitest";
import { FIT_KEYS, isFitKey, nearestFit } from "./fits";
import { readMeasure, MEASURES } from "./measures";

describe("nearestFit", () => {
  it("rend la coupe demandée quand la catégorie la propose", () => {
    expect(nearestFit("ample", FIT_KEYS)).toBe("ample");
  });
  it("retombe sur la coupe la plus proche (veste de costume demandée baggy -> ample)", () => {
    expect(nearestFit("baggy", ["ajustee", "classique", "ample"])).toBe("ample");
    expect(nearestFit("ajustee", ["classique", "ample"])).toBe("classique");
  });
  it("à égale distance, la plus large l'emporte", () => {
    expect(nearestFit("classique", ["ajustee", "ample"])).toBe("ample");
  });
  it("catégorie sans coupe -> null", () => {
    expect(nearestFit("ample", [])).toBeNull();
  });
});

describe("isFitKey", () => {
  it("accepte les cinq coupes, refuse le reste", () => {
    for (const k of FIT_KEYS) expect(isFitKey(k)).toBe(true);
    expect(isFitKey("slim")).toBe(false);
    expect(isFitKey(3)).toBe(false);
  });
});

describe("readMeasure", () => {
  it("lit un slug simple", () => {
    expect(readMeasure({ chest: 98 }, MEASURES.chest)).toBe(98);
  });
  it("prend le plus fort des deux côtés d'une paire", () => {
    expect(readMeasure({ wrist_left: 17.5, wrist_right: 18 }, MEASURES.wrist)).toBe(18);
    expect(readMeasure({ wrist_right: 17 }, MEASURES.wrist)).toBe(17);
  });
  it("mesure absente ou entrées absentes -> null", () => {
    expect(readMeasure({}, MEASURES.head)).toBeNull();
    expect(readMeasure(undefined, MEASURES.head)).toBeNull();
  });
});
