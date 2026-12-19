import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { safeGetItem, safeSetItem } from "@/lib/storage";

interface SyncState {
  isSyncing: boolean;
  syncProgress: string;
  syncInterval: number;
  setSyncing: (syncing: boolean) => void;
  setSyncProgress: (progress: string) => void;
  setSyncInterval: (hours: number) => void;
}

const DEFAULT_INTERVAL = 6;

const toInterval = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const isSyncInterval = (v: unknown): v is number | string => toInterval(v) !== null;

const initialInterval =
  toInterval(safeGetItem("synk-sync-interval", isSyncInterval)) ?? DEFAULT_INTERVAL;

export const useSyncStore = create<SyncState>()(
  devtools(
    (set) => ({
      isSyncing: false,
      syncProgress: "",
      syncInterval: initialInterval,

      setSyncing: (syncing) => set({ isSyncing: syncing }, false, "sync/setSyncing"),

      setSyncProgress: (progress) => set({ syncProgress: progress }, false, "sync/setSyncProgress"),

      setSyncInterval: (hours) => {
        safeSetItem("synk-sync-interval", String(hours));
        set({ syncInterval: hours }, false, "sync/setSyncInterval");
      },
    }),
    { name: "syncStore", enabled: import.meta.env.DEV }
  )
);
