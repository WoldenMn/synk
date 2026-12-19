import { useEffect, useMemo, useState } from "react";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import {
  useClothingInputs,
  useClothingSizes,
  useSaveEstimatedSizes,
} from "@/features/clothingSizes/hooks";
import { CATEGORIES, GROUPS } from "@/features/clothingSizes/registry";
import { buildCardModel, estimatedEntries } from "@/features/clothingSizes/cardModel";
import type { SizeCategoryDef } from "@/features/clothingSizes/category";
import { SizeCard } from "@/features/clothingSizes/components/SizeCard";
import { SizeEditDialog } from "@/features/clothingSizes/components/SizeEditDialog";
import { BRANDS } from "@/features/clothingSizes/brands";
import { useSizePrefs } from "@/features/clothingSizes/preferences";
import { SizesHeader } from "./SizesHeader";

export function SizesView() {
  const { data: inputs, isLoading } = useClothingInputs();
  const { data: sizes } = useClothingSizes();
  const { system, fit, setSystem, setFit } = useSizePrefs();
  const [editing, setEditing] = useState<SizeCategoryDef | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const brand = selectedBrand ? (BRANDS.find((b) => b.id === selectedBrand) ?? null) : null;

  const saveEstimated = useSaveEstimatedSizes();
  const entries = useMemo(
    () => (inputs ? estimatedEntries(CATEGORIES, { inputs, sizes }, fit) : []),
    [inputs, sizes, fit]
  );

  useEffect(() => {
    if (!sizes || entries.length === 0) return;
    saveEstimated.mutate(entries);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on persiste quand l'estimation change, pas a chaque rendu
  }, [entries]);

  if (isLoading) return <LoadingSkeleton rows={6} height="h-24" />;

  const ctx = { inputs, sizes, fit, system, brand };
  const overrideOf = (key: string) =>
    sizes?.find((s) => s.category === key && s.source !== "estimated") ?? null;

  return (
    <div className="space-y-6">
      <SizesHeader
        brand={brand}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
        sizeSystem={system}
        setSizeSystem={setSystem}
        fit={fit}
        setFit={setFit}
      />

      {GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`tailles-${group.id}`} className="space-y-2">
          <h3
            id={`tailles-${group.id}`}
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {group.label}
          </h3>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {CATEGORIES.filter((c) => c.group === group.id).map((cat) => {
              const m = buildCardModel(cat, ctx);
              return (
                <SizeCard
                  key={cat.key}
                  label={cat.label}
                  hint={cat.hint}
                  mainValue={m.mainValue}
                  badge={m.badge}
                  conversions={m.conversions}
                  note={m.note}
                  alert={m.alert}
                  fits={m.fits}
                  emptyLabel={m.emptyLabel}
                  editable={!brand || !cat.brandGrid}
                  onEdit={() => setEditing(cat)}
                />
              );
            })}
          </div>
        </section>
      ))}

      {editing && (
        <SizeEditDialog
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          category={editing.key}
          label={editing.label}
          placeholder={`Ex : ${editing.example}`}
          current={overrideOf(editing.key)?.value ?? null}
          source={editing.manual ? "manual" : "override"}
        />
      )}
    </div>
  );
}
