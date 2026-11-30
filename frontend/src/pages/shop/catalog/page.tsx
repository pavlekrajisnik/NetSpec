import { PageMeta } from "@/components/shared/page-meta";
import { CatalogCard } from "@/components/shop/product/catalog-card";
import { ShopButton } from "@/components/shop/ui/button";
import { EmptyState } from "@/components/shop/ui/empty-state";
import { Icon } from "@/components/shop/ui/icon";
import { PageIntro } from "@/components/shop/ui/page-intro";
import { ShopSection } from "@/components/shop/ui/section";
import { apiRequest } from "@/lib/api";
import type { PagedResponse } from "@/types/catalog";
import type { ShopCategory, ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import FilterPanel from "./filter-panel";

const PAGE_SIZE = 12;

const sortOptions = [
  { value: "newest", label: "Najnovije" },
  { value: "name", label: "Naziv (A–Š)" },
  { value: "price-asc", label: "Cijena: niža prvo" },
  { value: "price-desc", label: "Cijena: viša prvo" },
];

function countLabel(count: number) {
  if (count === 1) return "1 proizvod";
  if (count >= 2 && count <= 4) return `${count} proizvoda`;
  return `${count} proizvoda`;
}

/** Katalog: /proizvodi i /kategorija/:categorySlug */
export default function CatalogPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<ShopCategory[]>([]);
  const [data, setData] = useState<PagedResponse<ShopProductListItem> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Izbor korisnika živi u adresi, pa se link može poslati i osvježiti
  const search = searchParams.get("search") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  // Polje za pretragu ima svoje stanje, da se ne šalje zahtjev na svako slovo
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => setSearchDraft(search), [search]);

  const activeCategory =
    categories.find((item) => item.slug === categorySlug) ?? null;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const loaded = await apiRequest<ShopCategory[]>("/catalog/categories");
        if (!cancelled) {
          setCategories(loaded);
        }
      } catch {
        if (!cancelled) {
          setCategories([]);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  // Cijela adresa kao jedan tekst; mijenja se na svaki filter, pa je dobra zavisnost
  const query = searchParams.toString();

  useEffect(() => {
    const current = new URLSearchParams(query);

    const params = new URLSearchParams({
      page: current.get("page") ?? "1",
      pageSize: String(PAGE_SIZE),
      sort: current.get("sort") ?? "newest",
    });

    if (categorySlug !== undefined) {
      params.set("category", categorySlug);
    }

    const term = (current.get("search") ?? "").trim();
    if (term !== "") {
      params.set("search", term);
    }

    for (const key of ["minPrice", "maxPrice"]) {
      const value = current.get(key);
      if (value !== null && value !== "") {
        params.set(key, value);
      }
    }

    // Proizvođač i specifikacije se smiju ponoviti više puta
    for (const value of current.getAll("manufacturer")) {
      params.append("manufacturer", value);
    }

    // Filteri po specifikacijama se ponavljaju: spec=kod:vrijednost
    for (const value of current.getAll("spec")) {
      params.append("spec", value);
    }

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const result = await apiRequest<PagedResponse<ShopProductListItem>>(
          `/catalog/products?${params.toString()}`,
        );

        if (!cancelled) {
          setData(result);
        }
      } catch {
        if (!cancelled) {
          setLoadError("Proizvode nije moguće učitati. Pokušajte ponovo.");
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
  }, [categorySlug, query]);

  /** Mijenja jedan parametar u adresi i vraća se na prvu stranu. */
  function changeParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);

    if (value === "") {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    next.delete("page");
    setSearchParams(next);
  }

  function goToPage(target: number) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(target));
    setSearchParams(next);
  }

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-10">
      <PageMeta
        title={`${activeCategory?.name ?? "Svi proizvodi"} – NetSpec`}
        description={
          activeCategory?.description ?? "Mrežna i telekomunikaciona oprema."
        }
      />

      <PageIntro
        title={activeCategory?.name ?? "Svi proizvodi"}
        subtitle={
          data !== null
            ? countLabel(data.totalItems)
            : (activeCategory?.description ?? undefined)
        }
      />

      {/* Kategorije */}
      <nav aria-label="Kategorije" className="flex flex-wrap gap-2">
        <Link
          to="/proizvodi"
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            categorySlug === undefined
              ? "border-biscay bg-biscay text-snow"
              : "border-shop-line text-shop-body hover:border-biscay",
          )}
        >
          Sve
        </Link>

        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/kategorija/${category.slug}`}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              category.slug === categorySlug
                ? "border-biscay bg-biscay text-snow"
                : "border-shop-line text-shop-body hover:border-biscay",
            )}
          >
            {category.name}
            <span className="ml-2 text-xs text-shop-mute">
              {category.productCount}
            </span>
          </Link>
        ))}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <FilterPanel categorySlug={categorySlug} />

        <div className="flex flex-col gap-6">
          {/* Pretraga i sortiranje */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form
              className="relative w-full sm:max-w-sm"
              onSubmit={(event) => {
                event.preventDefault();
                changeParam("search", searchDraft.trim());
              }}
            >
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-shop-mute"
              />
              <input
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Pretraga po nazivu ili šifri"
                aria-label="Pretraga proizvoda"
                className="h-12 w-full rounded-full border border-shop-line bg-shop-card pr-4 pl-11 text-sm text-shop-ink outline-none focus:border-biscay"
              />
            </form>

            <label className="flex items-center gap-2 text-sm text-shop-body">
              Sortiraj
              <select
                value={sort}
                onChange={(event) => changeParam("sort", event.target.value)}
                className="h-12 rounded-full border border-shop-line bg-shop-card px-4 text-sm text-shop-ink outline-none focus:border-biscay"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {isLoading && <p className="text-sm text-shop-mute">Učitavanje…</p>}

          {!isLoading && loadError !== "" && (
            <p className="text-sm text-persimmon" role="alert">
              {loadError}
            </p>
          )}

          {!isLoading && loadError === "" && items.length === 0 && (
            <EmptyState
              icon="search"
              title="Nema proizvoda"
              text={
                search.trim() === ""
                  ? "U ovoj kategoriji trenutno nema proizvoda."
                  : `Za pojam „${search}“ nije pronađen nijedan proizvod.`
              }
              actionLabel="Svi proizvodi"
              actionTo="/proizvodi"
            />
          )}

          {!isLoading && loadError === "" && items.length > 0 && (
            <>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <li key={product.id}>
                    <CatalogCard product={product} />
                  </li>
                ))}
              </ul>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4">
                  <ShopButton
                    variant="secondary"
                    disabled={page <= 1}
                    onClick={() => goToPage(page - 1)}
                  >
                    Prethodna
                  </ShopButton>

                  <span className="text-sm text-shop-body">
                    Strana {page} od {totalPages}
                  </span>

                  <ShopButton
                    variant="secondary"
                    disabled={page >= totalPages}
                    onClick={() => goToPage(page + 1)}
                  >
                    Sljedeća
                  </ShopButton>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ShopSection>
  );
}
