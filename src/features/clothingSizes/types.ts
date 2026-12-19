export type SizeSystem = "eu" | "us" | "uk";

// Les clés de categories.json ; registry.test.ts vérifie que les deux listes concordent.
export type CategoryKey =
  | "top"
  | "coat"
  | "shirt"
  | "jacket"
  | "pants"
  | "joggers"
  | "belt"
  | "hat"
  | "bracelet"
  | "gloves"
  | "shoes"
  | "socks";

export type GroupKey = "hauts" | "bas" | "accessoires" | "pieds";

// Catégories qu'une marque peut couvrir d'une grille propre.
export type BrandGridKey = "top" | "shirt" | "jacket" | "pants";

// Dernière valeur de chaque mensuration, par slug du catalogue (get_clothing_inputs).
export type ClothingInputs = Record<string, number>;

export interface ClothingSize {
  category: string;
  value: string;
  source: "override" | "manual" | "estimated";
  updated_at: string;
}

export interface SizeEstimate {
  eu: string;
  us?: string;
  uk?: string;
  // Une précision affichée avec les conversions (« taille S », « L chez Nike »).
  extra?: string;
  nearThreshold?: { size: string; direction: "down" | "up" };
}
