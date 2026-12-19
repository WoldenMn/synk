import type { SizeBand } from "./tables";

// Jogging, short, survêtement : tour de taille et tour de hanches du corps (cm)
// -> taille alpha. Nike, guide « mens bottoms alpha » (nike.com/size-fit, lu en
// pouces) et grille shorts en cm (img.nike.com.hk, lue), adidas concordant à
// 1 cm près (résumé). Taille et hanches en désaccord : les hanches l'emportent
// (Nike, lu) ; ici la plus grande des deux, pour que la taille ferme aussi.
export const JOGGERS_WAIST_BANDS: SizeBand[] = [
  { maxValue: 73, eu: "XS" },
  { maxValue: 81, eu: "S" },
  { maxValue: 89, eu: "M" },
  { maxValue: 97, eu: "L" },
  { maxValue: 109, eu: "XL" },
  { maxValue: 121, eu: "XXL" },
  { maxValue: 999, eu: "3XL" },
];

export const JOGGERS_HIP_BANDS: SizeBand[] = [
  { maxValue: 88, eu: "XS" },
  { maxValue: 96, eu: "S" },
  { maxValue: 104, eu: "M" },
  { maxValue: 112, eu: "L" },
  { maxValue: 120, eu: "XL" },
  { maxValue: 128, eu: "XXL" },
  { maxValue: 999, eu: "3XL" },
];

// Ceinture : longueur en cm jusqu'au trou du milieu = tour de taille + 5 cm,
// arrondie à la taille de ceinture au-dessus (C&A, résumé ; Dents : taille
// 81-86 -> ceinture 86-91, lu). Correspondance EU -> UK/US : Hugo Boss, grille
// ceintures homme (hugoboss.com/fr, lue) : 80 = 30, 85 = 32 … 120 = 46 ; elle
// retombe sur la règle US « taille de pantalon + 2 pouces » (Browning, Dents, lus).
export const BELT_ALLOWANCE_CM = 5;

export const BELT_BANDS: SizeBand[] = [80, 85, 90, 95, 100, 105, 110, 115, 120].map((cm) => {
  const inches = String(30 + ((cm - 80) / 5) * 2);
  return { maxValue: cm, eu: String(cm), us: inches, uk: inches };
});

// Casquette, bonnet : taille EU = tour de tête arrondi au cm supérieur ; lettres
// 53-54 XS, 55-56 S, 57-58 M, 59-60 L, 61-62 XL, 63-64 XXL (The English Hatter,
// lu ; Arc'teryx S-M 55-57, lu). Casquette ajustée New Era 59FIFTY : la plus
// petite taille dont le tour (cm) couvre la tête (neweracap.co.uk, guide, lu).
export const HAT_ALPHA_BANDS: SizeBand[] = [
  { maxValue: 54, eu: "XS" },
  { maxValue: 56, eu: "S" },
  { maxValue: 58, eu: "M" },
  { maxValue: 60, eu: "L" },
  { maxValue: 62, eu: "XL" },
  { maxValue: 999, eu: "XXL" },
];

export const NEW_ERA_BANDS: SizeBand[] = [
  { maxValue: 54.9, eu: "6 7/8" },
  { maxValue: 55.8, eu: "7" },
  { maxValue: 56.8, eu: "7 1/8" },
  { maxValue: 57.7, eu: "7 1/4" },
  { maxValue: 58.7, eu: "7 3/8" },
  { maxValue: 59.6, eu: "7 1/2" },
  { maxValue: 60.6, eu: "7 5/8" },
  { maxValue: 61.5, eu: "7 3/4" },
  { maxValue: 62.5, eu: "7 7/8" },
  { maxValue: 999, eu: "8" },
];

// Gants : tour de main serré aux articulations, sans le pouce. Lettres Nike
// (nike.com/fi/size-fit/gloves, lu) : S jusqu'à 20,3 cm, M 21,6, L 22,9, XL au-delà.
// Taille numérique = tour de main en pouces, au demi-pouce (Reusch, via
// détaillants, résumé). Entre deux, la plus grande.
export const GLOVE_BANDS: SizeBand[] = [
  { maxValue: 20.3, eu: "S" },
  { maxValue: 21.6, eu: "M" },
  { maxValue: 22.9, eu: "L" },
  { maxValue: 999, eu: "XL" },
];

// Chaussettes : fourchettes de pointure EU 35-38, 39-42, 43-46, 47-50 (Hugo Boss,
// grille chaussettes, lue ; Nike M 38-42,5, L 43-46, lu ; ECCO, résumé).
export const SOCK_BANDS: SizeBand[] = [
  { maxValue: 38.5, eu: "35-38" },
  { maxValue: 42.5, eu: "39-42" },
  { maxValue: 46.5, eu: "43-46" },
  { maxValue: 999, eu: "47-50" },
];
