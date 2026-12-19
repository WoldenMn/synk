import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ViewTabs } from "./ViewTabs";
import { SizesHeader } from "./SizesHeader";

describe("bascules de Mensurations", () => {
  it("la vue active de ViewTabs est annoncée", () => {
    render(<ViewTabs view="sizes" setView={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Tailles", pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fiche", pressed: false })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tours de corps", pressed: false })
    ).toBeInTheDocument();
  });

  it("le système de tailles et la coupe actifs sont annoncés", () => {
    render(
      <SizesHeader
        brand={null}
        selectedBrand={null}
        setSelectedBrand={vi.fn()}
        sizeSystem="us"
        setSizeSystem={vi.fn()}
        fit="ample"
        setFit={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "US", pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EU", pressed: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ample", pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Baggy", pressed: false })).toBeInTheDocument();
  });
});
