import { describe, it, expect, beforeEach, vi } from "vitest";

async function freshStore() {
  vi.resetModules();
  const mod = await import("./syncStore");
  return mod.useSyncStore;
}

describe("syncStore, intervalle relu au lancement suivant", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.each([1, 12, 24, 0])("l'intervalle %i survit a une recreation du magasin", async (hours) => {
    const first = await freshStore();
    first.getState().setSyncInterval(hours);

    const second = await freshStore();
    expect(second.getState().syncInterval).toBe(hours);
    expect(localStorage.getItem("synk-sync-interval")).toBe(String(hours));
  });

  it.each(["abc", "-1", "Infinity", "[1]", "true", ""])(
    "une valeur stockee refusee (%j) retombe sur 6",
    async (stored) => {
      localStorage.setItem("synk-sync-interval", stored);
      const store = await freshStore();
      expect(store.getState().syncInterval).toBe(6);
    }
  );

  it("la forme texte JSON deja stockee est relue", async () => {
    localStorage.setItem("synk-sync-interval", JSON.stringify("12"));
    const store = await freshStore();
    expect(store.getState().syncInterval).toBe(12);
  });
});
