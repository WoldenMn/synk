import { create } from "zustand";
import { safeGetItem, safeSetItem, isString } from "@/lib/storage";
import { DEFAULT_FIT, isFitKey, type FitKey } from "./fits";
import type { SizeSystem } from "./types";

const SIZE_SYSTEMS: readonly SizeSystem[] = ["eu", "us", "uk"];
const isSizeSystem = (v: unknown): v is SizeSystem =>
  isString(v) && (SIZE_SYSTEMS as readonly string[]).includes(v);

const SYSTEM_KEY = "synk-size-system";
const FIT_KEY = "synk-size-fit";

interface SizePrefs {
  system: SizeSystem;
  fit: FitKey;
  setSystem: (system: SizeSystem) => void;
  setFit: (fit: FitKey) => void;
}

// Préférences d'affichage des tailles, propres au domaine : retirer le domaine
// retire aussi ses préférences.
export const useSizePrefs = create<SizePrefs>()((set) => ({
  system: safeGetItem(SYSTEM_KEY, isSizeSystem) ?? "eu",
  fit: safeGetItem(FIT_KEY, isFitKey) ?? DEFAULT_FIT,
  setSystem: (system) => {
    safeSetItem(SYSTEM_KEY, system);
    set({ system });
  },
  setFit: (fit) => {
    safeSetItem(FIT_KEY, fit);
    set({ fit });
  },
}));

export { SIZE_SYSTEMS };
