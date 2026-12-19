import type { FitKey } from "../fits";

// Écart de chaque coupe, en cm, ajouté à la mesure du corps avant de lire la
// grille : aisance voulue de la coupe moins aisance de la coupe classique.
// Ces écarts visent une pièce de coupe normale portée plus large ; une pièce
// déjà vendue oversize se prend dans sa taille classique (Opumo sur Fear of God
// Essentials, Gymshark, lus le 2026-11-28).
type Deltas = Partial<Record<FitKey, number>>;

// Haut, tour de poitrine. Aisance d'une chemise homme : slim 12 cm, normale 16,
// ample 20 (sewguide.com/ease-in-clothing, lu ; PatternReview, fil du
// 2018-09-12 : slim 10-12, moyenne 14-16, ample 20, lu ; Mascultory, résumé
// concordant). Oversize et baggy : aucune grille chiffrée publiée ; Gymshark
// conseille « une taille ou deux » au-dessus pour plus d'ampleur, et le pas entre
// deux tailles de haut est de 8 cm de poitrine (nike.com mens-tops-alpha, lu) :
// oversize = une taille (+8), baggy = deux tailles (+16). Estimation.
export const TOP_FIT_DELTAS: Deltas = {
  ajustee: -4,
  classique: 0,
  ample: 4,
  oversize: 8,
  baggy: 16,
};

// Blouson, manteau porté sur un sweat : + 2,5 à 5 cm à la poitrine selon les
// guides de détaillants (résumés concordants), pris au plus haut, ajouté à la coupe.
export const LAYERING_DELTA = 5;

export function withLayering(deltas: Deltas): Deltas {
  return Object.fromEntries(
    Object.entries(deltas).map(([fit, delta]) => [fit, (delta ?? 0) + LAYERING_DELTA])
  ) as Deltas;
}

// Veste de costume, tour de poitrine. Charles Tyrwhitt (guide des vestes, lu) :
// corps 102 cm -> 108 cm en slim, 110,5 en classique, soit 2,5 cm d'écart.
// Ample : + 5, hypothèse (aucune grille officielle lue). Pas de coupe oversize
// ou baggy en tailleur.
export const JACKET_FIT_DELTAS: Deltas = {
  ajustee: -2.5,
  classique: 0,
  ample: 5,
};

// Pantalon, tour de taille. Un jean baggy ou relaxed se prend à sa taille, l'ampleur
// est dans la coupe (Levi's 578 Baggy, résumé ; Carhartt WIP, résumé). Porté bas
// avec ceinture : + 2 pouces de taille pour une taille mi-haute (Dickies 874,
// dickies.eu size chart, lu), soit + 5 cm.
export const PANTS_WAIST_DELTAS: Deltas = {
  ajustee: 0,
  classique: 0,
  ample: 0,
  baggy: 5,
};

// Longueur ajoutée à l'entrejambe, en cm : cassure légère en ample, empilement
// sur la chaussure en baggy (« 2 pouces de plus », guides de marques résumés,
// Famme : une longueur plus longue convient au baggy, lu). Estimation.
export const PANTS_LENGTH_DELTAS: Deltas = {
  ajustee: 0,
  classique: 0,
  ample: 2.5,
  baggy: 5,
};

// Jogging, short à taille élastique : la grille corps se lit telle quelle ; un
// baggy se porte bas comme le pantalon (+ 5 cm, Dickies, lu).
export const JOGGERS_FIT_DELTAS: Deltas = {
  classique: 0,
  baggy: 5,
};

// Ceinture : la longueur suit la taille où le pantalon se porte (+ 5 cm en baggy,
// voir PANTS_WAIST_DELTAS).
export const BELT_FIT_DELTAS: Deltas = {
  classique: 0,
  baggy: 5,
};

// Bracelet : ajout au tour de poignet, ajusté + 1 cm, confort + 1,5, ample + 2,5
// (grille Pandora FR, lue : poignet 17-18 -> bracelet 19 ; guides de bijoutiers
// résumés). La « coupe » d'un bracelet est son jeu au poignet.
export const BRACELET_FIT_DELTAS: Deltas = {
  ajustee: 1,
  classique: 1.5,
  ample: 2.5,
};
