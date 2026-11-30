import { Icon } from "@/components/shop/ui/icon";
import { apiRequest } from "@/lib/api";
import type { ShopFilters, ShopSpecFilter } from "@/types/shop";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

type FilterPanelProps = {
  categorySlug: string | undefined;
};

type Range = { from: string; to: string };

const labelClasses = "mb-2 block text-sm font-semibold text-shop-ink";

const numberInputClasses =
  "h-10 w-full rounded-lg border border-shop-line bg-shop-card px-3 text-sm text-shop-ink outline-none focus:border-biscay";

const selectClasses =
  "h-10 w-full rounded-lg border border-shop-line bg-shop-card px-3 text-sm text-shop-ink outline-none focus:border-biscay";

/** "24-48" → { from: "24", to: "48" } */
function splitRange(value: string | null): Range {
  if (value === null) {
    return { from: "", to: "" };
  }

  if (value.startsWith("-")) {
    return { from: "", to: value.slice(1) };
  }

  const [from, to] = value.split("-", 2);
  return { from: from ?? "", to: to ?? from ?? "" };
}

/** { from: "24", to: "" } → "24-" ; prazno sa obje strane → null (filter se briše) */
function joinRange(range: Range): string | null {
  const from = range.from.trim();
  const to = range.to.trim();

  if (from === "" && to === "") {
    return null;
  }

  if (from === "") {
    return `-${to}`;
  }

  return `${from}-${to}`;
}

/** Bočni panel filtera; sadržaj zavisi od atributa izabrane kategorije. */
export default function FilterPanel({ categorySlug }: FilterPanelProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<ShopFilters | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (categorySlug === undefined) {
      setFilters(null);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);

      try {
        const loaded = await apiRequest<ShopFilters>(
          `/catalog/categories/${categorySlug}/filters`,
        );

        if (!cancelled) {
          setFilters(loaded);
        }
      } catch {
        if (!cancelled) {
          setFilters(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  // ----- čitanje i pisanje filtera u adresi -----

  /** Vrijednost jednog spec filtera, npr. za "port_count" vrati "24-48". */
  function readSpec(code: string): string | null {
    const prefix = `${code}:`;
    const found = searchParams
      .getAll("spec")
      .find((item) => item.startsWith(prefix));

    return found === undefined ? null : found.slice(prefix.length);
  }

  /** Upisuje ili briše jedan spec filter; ostali ostaju netaknuti. */
  function writeSpec(code: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    const others = next
      .getAll("spec")
      .filter((item) => !item.startsWith(`${code}:`));

    next.delete("spec");
    others.forEach((item) => next.append("spec", item));

    if (value !== null && value !== "") {
      next.append("spec", `${code}:${value}`);
    }

    next.delete("page");
    setSearchParams(next);
  }

  /** Uključuje ili isključuje jednu vrijednost parametra koji se smije ponoviti. */
  function toggleParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    const current = next.getAll(key);
    const without = current.filter((item) => item !== value);

    next.delete(key);
    without.forEach((item) => next.append(key, item));

    // Ako je vrijednost bila uključena, ostaje isključena; inače se dodaje
    if (without.length === current.length) {
      next.append(key, value);
    }

    next.delete("page");
    setSearchParams(next);
  }

  function writeParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);

    if (value === null || value === "") {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    next.delete("page");
    setSearchParams(next);
  }

  function clearAll() {
    const next = new URLSearchParams();
    const sort = searchParams.get("sort");
    const search = searchParams.get("search");

    if (sort !== null) next.set("sort", sort);
    if (search !== null) next.set("search", search);

    setSearchParams(next);
  }

  const activeCount =
    searchParams.getAll("spec").length +
    searchParams.getAll("manufacturer").length +
    (searchParams.get("minPrice") === null &&
    searchParams.get("maxPrice") === null
      ? 0
      : 1);

  if (categorySlug === undefined) {
    return (
      <aside className="rounded-xl bg-shop-card p-5">
        <p className="text-sm text-shop-body">
          Izaberite kategoriju da biste filtrirali po tehničkim
          karakteristikama.
        </p>
      </aside>
    );
  }

  if (isLoading || filters === null) {
    return (
      <aside className="rounded-xl bg-shop-card p-5">
        <p className="text-sm text-shop-mute">Učitavanje filtera…</p>
      </aside>
    );
  }

  return (
    <aside className="flex flex-col gap-6 rounded-xl bg-shop-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold text-shop-ink">
          <Icon name="bolt" size={18} />
          Filteri
        </h2>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="ns-link ns-link-hidden text-sm font-semibold text-biscay"
          >
            Očisti ({activeCount})
          </button>
        )}
      </div>

      {/* Cijena */}
      <div>
        <span className={labelClasses}>Cijena (€)</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            defaultValue={searchParams.get("minPrice") ?? ""}
            placeholder={String(Math.floor(filters.minPrice))}
            aria-label="Najniža cijena"
            className={numberInputClasses}
            onBlur={(event) => writeParam("minPrice", event.target.value)}
          />
          <span className="text-shop-mute">–</span>
          <input
            type="number"
            min={0}
            defaultValue={searchParams.get("maxPrice") ?? ""}
            placeholder={String(Math.ceil(filters.maxPrice))}
            aria-label="Najviša cijena"
            className={numberInputClasses}
            onBlur={(event) => writeParam("maxPrice", event.target.value)}
          />
        </div>
      </div>

      {/* Proizvođač */}
      {filters.manufacturers.length > 0 && (
        <div>
          <span className={labelClasses}>Proizvođač</span>
          <ul className="flex flex-col gap-2">
            {filters.manufacturers.map((manufacturer) => {
              const checked = searchParams
                .getAll("manufacturer")
                .includes(manufacturer.slug);

              return (
                <li key={manufacturer.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-shop-body">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleParam("manufacturer", manufacturer.slug)
                      }
                      className="size-4 accent-biscay"
                    />
                    <span className="flex-1">{manufacturer.name}</span>
                    <span className="text-xs text-shop-mute">
                      {manufacturer.productCount}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Tehnički atributi označeni kao filterable */}
      {filters.specs.map((spec) => (
        <SpecField
          key={spec.code}
          spec={spec}
          value={readSpec(spec.code)}
          onChange={(value) => writeSpec(spec.code, value)}
        />
      ))}
    </aside>
  );
}

type SpecFieldProps = {
  spec: ShopSpecFilter;
  value: string | null;
  onChange: (value: string | null) => void;
};

/** Jedan filter; kontrola se bira prema tipu atributa. */
function SpecField({ spec, value, onChange }: SpecFieldProps) {
  const title = spec.unit === null ? spec.name : `${spec.name} (${spec.unit})`;

  if (spec.dataType === "NUMBER") {
    const range = splitRange(value);

    return (
      <div>
        <span className={labelClasses}>{title}</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            defaultValue={range.from}
            placeholder={spec.minValue === null ? "od" : String(spec.minValue)}
            aria-label={`${spec.name}, od`}
            className={numberInputClasses}
            onBlur={(event) =>
              onChange(joinRange({ ...range, from: event.target.value }))
            }
          />
          <span className="text-shop-mute">–</span>
          <input
            type="number"
            defaultValue={range.to}
            placeholder={spec.maxValue === null ? "do" : String(spec.maxValue)}
            aria-label={`${spec.name}, do`}
            className={numberInputClasses}
            onBlur={(event) =>
              onChange(joinRange({ ...range, to: event.target.value }))
            }
          />
        </div>
      </div>
    );
  }

  if (spec.dataType === "BOOLEAN") {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-sm text-shop-body">
        <input
          type="checkbox"
          checked={value === "true"}
          onChange={(event) => onChange(event.target.checked ? "true" : null)}
          className="size-4 accent-biscay"
        />
        {title}
      </label>
    );
  }

  if (spec.dataType === "ENUM") {
    return (
      <div>
        <span className={labelClasses}>{title}</span>
        <select
          value={value ?? ""}
          onChange={(event) =>
            onChange(event.target.value === "" ? null : event.target.value)
          }
          className={selectClasses}
        >
          <option value="">Sve</option>
          {spec.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // TEXT nikad ne stigne ovdje: backend odbija da TEXT atribut bude filter
  // (SpecificationDefinitionsController, provjera "Atribut tipa TEXT ne može biti filter u katalogu.")
  return null;
}
