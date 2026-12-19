import type { ClothingInputs } from "./types";

// Une mesure du corps lue pour une taille : un slug du catalogue, ou les deux
// côtés d'une paire (le plus fort l'emporte, le vêtement doit passer des deux côtés).
export interface MeasureRef {
  slugs: readonly string[];
  label: string;
}

export const MEASURES = {
  chest: { slugs: ["chest"], label: "tour de poitrine" },
  neck: { slugs: ["neck"], label: "tour de cou" },
  waist: { slugs: ["waist"], label: "tour de taille" },
  hips: { slugs: ["hips"], label: "tour de hanches" },
  inseam: { slugs: ["inseam"], label: "entrejambe" },
  head: { slugs: ["head"], label: "tour de tête" },
  wrist: { slugs: ["wrist_left", "wrist_right"], label: "tour de poignet" },
  hand: { slugs: ["hand_left", "hand_right"], label: "tour de main" },
} as const satisfies Record<string, MeasureRef>;

export function readMeasure(inputs: ClothingInputs | undefined, ref: MeasureRef): number | null {
  if (!inputs) return null;
  const values = ref.slugs
    .map((slug) => inputs[slug])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return values.length > 0 ? Math.max(...values) : null;
}
