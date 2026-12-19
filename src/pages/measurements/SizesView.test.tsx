import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SizesView } from "./SizesView";
import { BRANDS } from "@/features/clothingSizes/brands";
import { GROUPS } from "@/features/clothingSizes/registry";
import { useSizePrefs } from "@/features/clothingSizes/preferences";
import type { ClothingSize } from "@/features/clothingSizes/types";
import { defined } from "@/test-utils/defined";

const mutate = vi.fn();
let sizes: ClothingSize[] = [];

vi.mock("@/features/clothingSizes/hooks", () => ({
  useClothingInputs: () => ({
    data: { chest: 100, neck: 40, waist: 82, inseam: 82, head: 57 },
    isLoading: false,
  }),
  useClothingSizes: () => ({ data: sizes }),
  useSaveEstimatedSizes: () => ({ mutate }),
  useSetClothingSize: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteClothingSize: () => ({ mutate: vi.fn() }),
}));

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <SizesView />
    </QueryClientProvider>
  );
}

function card(label: string): HTMLElement {
  const title = screen.getByText(label, { selector: "p" });
  return defined(title.parentElement);
}

beforeEach(() => {
  sizes = [];
  mutate.mockReset();
  useSizePrefs.setState({ system: "eu", fit: "classique" });
});

describe("SizesView — mode marque", () => {
  it("liste Générique + les marques dans le sélecteur", () => {
    mount();
    const select = screen.getByLabelText("Marque") as HTMLSelectElement;
    const options = Array.from(select.options);
    expect(options[0]?.textContent).toBe("Générique");
    expect(options[0]?.value).toBe("");
    expect(options.length).toBe(1 + BRANDS.length);
    for (const b of BRANDS) {
      expect(options.some((o) => o.value === b.id)).toBe(true);
    }
  });

  it("bascule sur une marque et change l'affichage (sous-titre indicatif + switch EU/US/UK masqué)", () => {
    mount();
    const select = screen.getByLabelText("Marque") as HTMLSelectElement;
    expect(screen.getByRole("button", { name: "EU" })).toBeInTheDocument();

    const firstBrand = defined(BRANDS[0]);
    fireEvent.change(select, { target: { value: firstBrand.id } });

    expect(
      screen.getByText(
        new RegExp(
          `Tailles ${firstBrand.label} estimées depuis vos mensurations, à titre indicatif`,
          "i"
        )
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "EU" })).not.toBeInTheDocument();
  });
});

describe("SizesView — coupes et groupes", () => {
  it("range les catégories par groupe", () => {
    mount();
    for (const g of GROUPS) {
      expect(screen.getByRole("heading", { name: g.label })).toBeInTheDocument();
    }
  });

  it("la coupe choisie change la taille et la ligne de coupes la montre", () => {
    mount();
    expect(within(card("Haut")).getByText("M")).toBeInTheDocument();

    fireEvent.click(
      within(screen.getByRole("group", { name: "Coupe" })).getByRole("button", { name: "Baggy" })
    );

    const haut = card("Haut");
    expect(within(haut).getByText("XL")).toBeInTheDocument();
    const active = within(within(haut).getByRole("list")).getByText(/Baggy/);
    expect(active).toHaveAttribute("aria-current", "true");
    expect(useSizePrefs.getState().fit).toBe("baggy");
  });

  it("persiste la taille de la coupe choisie, coupe nommée", () => {
    useSizePrefs.setState({ fit: "ample" });
    mount();
    const saved = mutate.mock.lastCall?.[0] as { category: string; value: string }[];
    expect(saved).toContainEqual({ category: "top", value: "M (ample)" });
    expect(saved).toContainEqual({ category: "shirt", value: "40" });
  });

  it("une taille estimée enregistrée ne s'affiche pas comme « votre taille »", () => {
    sizes = [{ category: "top", value: "S", source: "estimated", updated_at: "" }];
    mount();
    const haut = card("Haut");
    expect(within(haut).getByText("estimé")).toBeInTheDocument();
    expect(within(haut).queryByText("votre taille")).not.toBeInTheDocument();
  });

  it("une mesure absente est nommée sur sa carte", () => {
    mount();
    expect(
      within(card("Gants")).getByText("Il manque le tour de main pour l'estimer")
    ).toBeInTheDocument();
  });
});
