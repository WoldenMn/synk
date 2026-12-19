import { Select } from "@/components/ui/select";
import { BRANDS, type Brand } from "@/features/clothingSizes/brands";
import { FIT_KEYS, FIT_LABELS, type FitKey } from "@/features/clothingSizes/fits";
import { SIZE_SYSTEMS } from "@/features/clothingSizes/preferences";
import type { SizeSystem } from "@/features/clothingSizes/types";

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  text: (value: T) => string;
}

function Segmented<T extends string>({ label, options, value, onChange, text }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-md border">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          aria-pressed={value === opt}
          onClick={() => onChange(opt)}
          className={`px-3 py-1.5 text-xs font-medium ${
            value === opt ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          {text(opt)}
        </button>
      ))}
    </div>
  );
}

interface Props {
  brand: Brand | null;
  selectedBrand: string | null;
  setSelectedBrand: (id: string | null) => void;
  sizeSystem: SizeSystem;
  setSizeSystem: (system: SizeSystem) => void;
  fit: FitKey;
  setFit: (fit: FitKey) => void;
}

export function SizesHeader({
  brand,
  selectedBrand,
  setSelectedBrand,
  sizeSystem,
  setSizeSystem,
  fit,
  setFit,
}: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold">Tailles de vêtements</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {brand
            ? `Tailles ${brand.label} estimées depuis vos mensurations, à titre indicatif`
            : "Estimées depuis vos mensurations, valeurs indicatives"}
        </p>
        {(fit === "oversize" || fit === "baggy") && (
          <p className="mt-1 max-w-xl text-xs text-warning-text">
            {FIT_LABELS[fit]} : estimation, une à deux tailles au-dessus d'une pièce de coupe
            normale. Une pièce déjà vendue oversize se prend dans ta taille classique.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Coupe"
          options={FIT_KEYS}
          value={fit}
          onChange={setFit}
          text={(f) => FIT_LABELS[f]}
        />
        <Select
          value={selectedBrand ?? ""}
          onChange={(e) => setSelectedBrand(e.target.value || null)}
          aria-label="Marque"
          className="h-9 w-40"
        >
          <option value="">Générique</option>
          {BRANDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </Select>
        {!brand && (
          <Segmented
            label="Système de tailles"
            options={SIZE_SYSTEMS}
            value={sizeSystem}
            onChange={setSizeSystem}
            text={(s) => s.toUpperCase()}
          />
        )}
      </div>
    </div>
  );
}
