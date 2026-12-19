export const FIT_KEYS = ["ajustee", "classique", "ample", "oversize", "baggy"] as const;
export type FitKey = (typeof FIT_KEYS)[number];

export const FIT_LABELS: Record<FitKey, string> = {
  ajustee: "Ajustée",
  classique: "Classique",
  ample: "Ample",
  oversize: "Oversize",
  baggy: "Baggy",
};

export const DEFAULT_FIT: FitKey = "classique";

export function isFitKey(v: unknown): v is FitKey {
  return typeof v === "string" && (FIT_KEYS as readonly string[]).includes(v);
}

// Coupe la plus proche parmi celles qu'une catégorie propose (une veste de
// costume ne se porte pas baggy) ; à égale distance, la plus large l'emporte.
export function nearestFit(wanted: FitKey, available: readonly FitKey[]): FitKey | null {
  if (available.includes(wanted)) return wanted;
  const at = FIT_KEYS.indexOf(wanted);
  let best: FitKey | null = null;
  let bestDistance = Infinity;
  for (const fit of available) {
    const distance = Math.abs(FIT_KEYS.indexOf(fit) - at);
    if (distance < bestDistance || (distance === bestDistance && FIT_KEYS.indexOf(fit) > at)) {
      best = fit;
      bestDistance = distance;
    }
  }
  return best;
}
