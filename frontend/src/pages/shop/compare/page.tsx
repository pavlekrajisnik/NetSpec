import { PageMeta } from "@/components/shared/page-meta";
import { Reveal } from "@/components/shop/motion/reveal";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { EmptyState } from "@/components/shop/ui/empty-state";
import { Icon } from "@/components/shop/ui/icon";
import { PageIntro } from "@/components/shop/ui/page-intro";
import { ShopSection } from "@/components/shop/ui/section";
import { ProductThumb } from "@/components/shop/product/product-thumb";
import { COMPARE_LIMIT } from "@/components/shop/shop-ui-context";
import { useProductDetails } from "@/hooks/use-catalog";
import { fetchProducts } from "@/lib/catalog-api";
import { formatPrice } from "@/lib/format";
import { formatSpecValue } from "@/lib/spec";
import type { ShopProductDetail, ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import { Link } from "react-router";

type CompareRow = {
  label: string;
  /** Vrijednost za svaki proizvod (istim redom kao kolone). */
  values: string[];
  /** true ako se bar jedna vrijednost razlikuje od ostalih. */
  differs: boolean;
};

/** Pravi redove tabele: osnovni podaci + sve specifikacije kategorije. */
function buildRows(items: ShopProductDetail[]): CompareRow[] {
  if (items.length === 0) return [];

  const base: [string, (product: ShopProductDetail) => string][] = [
    ["Cijena", (product) => formatPrice(product.price)],
    ["Proizvođač", (product) => product.manufacturerName],
    ["Šifra", (product) => product.sku],
    [
      "Dostupnost",
      (product) => (product.status === "ACTIVE" ? "Na stanju" : "Nedostupno"),
    ],
  ];

  // Svi proizvodi su iste kategorije, ali neki možda nemaju popunjen svaki
  // atribut. Zato se spisak redova pravi od svih atributa koji se pojave.
  const seen = new Map<number, string>();

  for (const product of items) {
    for (const value of product.specValues) {
      if (!seen.has(value.definitionId)) {
        seen.set(value.definitionId, value.name);
      }
    }
  }

  const specs: [string, (product: ShopProductDetail) => string][] = [
    ...seen,
  ].map(([definitionId, name]) => [
    name,
    (product) => {
      const value = product.specValues.find(
        (item) => item.definitionId === definitionId,
      );

      return value === undefined ? "—" : formatSpecValue(value);
    },
  ]);

  return [...base, ...specs].map(([label, read]) => {
    const values = items.map(read);
    return { label, values, differs: new Set(values).size > 1 };
  });
}

/** Poređenje proizvoda: /compare – specifikacije su redovi, proizvodi su kolone. */
export default function ComparePage() {
  const { compare, toggleCompare, removeFromCompare, clearCompare, addToCart } =
    useShopUi();
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const { products: items } = useProductDetails(compare);

  const categorySlug = items[0]?.categorySlug;
  const categoryName = items[0]?.categoryName ?? "";

  const rows = buildRows(items);
  const differenceCount = rows.filter((row) => row.differs).length;
  const visibleRows =
    onlyDifferences && items.length > 1
      ? rows.filter((row) => row.differs)
      : rows;

  // Prijedlozi: ostali proizvodi ISTE kategorije koji još nisu u poređenju
  const [suggestions, setSuggestions] = useState<ShopProductListItem[]>([]);

  useEffect(() => {
    if (categorySlug === undefined) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;

    fetchProducts(
      new URLSearchParams({ category: categorySlug, pageSize: "12" }),
    )
      .then((result) => {
        if (!cancelled) {
          setSuggestions(result.items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSuggestions([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  const canAddMore = items.length < COMPARE_LIMIT;

  const visibleSuggestions = suggestions.filter(
    (product) => !compare.includes(product.slug),
  );

  /** Poređenju i korpi treba samo ovoliko podataka o proizvodu. */
  const asItem = (product: {
    id: number;
    slug: string;
    name: string;
    status: string;
  }) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: categorySlug ?? "",
    categoryName,
  });

  return (
    <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-12">
      <PageMeta
        title="Poređenje proizvoda – NetSpec"
        description="Uporedite tehničke specifikacije proizvoda iste kategorije."
      />
      <PageIntro
        title="Poređenje"
        subtitle={
          categorySlug !== undefined
            ? `Kategorija: ${categoryName} · ${items.length} od ${COMPARE_LIMIT} proizvoda`
            : undefined
        }
        actions={
          items.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="ns-link ns-link-hidden text-base font-semibold text-biscay"
            >
              Očisti poređenje
            </button>
          )
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon="scale"
          title="Nema proizvoda za poređenje"
          text="Kliknite na ikonicu vage na kartici proizvoda. Porediti se mogu samo proizvodi iste kategorije, npr. ruter sa ruterom."
        />
      ) : (
        <>
          {/* ---------- Alatna traka: legenda + prekidač "samo razlike" ---------- */}
          <Reveal className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex items-center gap-2.5 text-[15px] tracking-[0.02em] text-shop-body">
              <span className="size-3 rounded-full bg-aqua ring-1 ring-biscay" />
              {items.length < 2
                ? "Dodajte još jedan proizvod iste kategorije da biste vidjeli razlike."
                : differenceCount === 0
                  ? "Proizvodi imaju iste specifikacije."
                  : `Označeni redovi se razlikuju (${differenceCount} od ${rows.length}).`}
            </p>
            <button
              type="button"
              role="switch"
              aria-checked={onlyDifferences}
              disabled={items.length < 2}
              onClick={() => setOnlyDifferences(!onlyDifferences)}
              className="group/sw flex items-center gap-3 text-[15px] font-semibold tracking-[0.02em] text-biscay disabled:opacity-40"
            >
              <span
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors duration-300",
                  onlyDifferences ? "bg-biscay-800" : "bg-shop-mute",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-5 rounded-full bg-snow transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    onlyDifferences && "translate-x-5",
                  )}
                />
              </span>
              Prikaži samo razlike
            </button>
          </Reveal>

          {/* ---------- Tabela (na uskom ekranu se skrola vodoravno, prva kolona ostaje zalijepljena) ---------- */}
          <Reveal className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-max border-separate border-spacing-0 text-left lg:min-w-0 lg:table-fixed">
              <caption className="sr-only">
                Poređenje proizvoda iz kategorije {categoryName}
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-[124px] bg-snow align-bottom lg:w-[200px]"
                  >
                    <span className="block pb-4 text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
                      Specifikacija
                    </span>
                  </th>
                  {items.map((product) => (
                    <th
                      key={product.slug}
                      scope="col"
                      className="w-[220px] p-0 pb-4 pl-4 align-top font-normal lg:w-auto lg:pl-5"
                    >
                      <div className="ns-card-in relative flex h-full flex-col rounded-xl bg-shop-card">
                        <Link
                          to={`/products/${product.slug}`}
                          aria-label={product.name}
                          className="group/col block overflow-hidden rounded-xl"
                        >
                          <ProductThumb
                            imagePath={product.imagePaths[0] ?? null}
                            categoryIcon={product.categoryIcon}
                            name={product.name}
                            className={cn(
                              "aspect-[4/3] w-full",
                              product.status !== "ACTIVE" &&
                                "opacity-60 grayscale-[0.6]",
                            )}
                            mediaClassName="p-4 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/col:scale-110"
                          />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Ukloni iz poređenja: ${product.name}`}
                          title="Ukloni iz poređenja"
                          onClick={() => removeFromCompare(product.slug)}
                          className="absolute top-2 right-2 grid size-9 place-items-center rounded-full border border-shop-line bg-white/80 text-biscay backdrop-blur-sm transition-colors hover:border-persimmon hover:bg-persimmon hover:text-snow"
                        >
                          <Icon name="close" size={16} />
                        </button>
                        <div className="flex flex-1 flex-col gap-2 p-3">
                          <p className="text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
                            {product.manufacturerName}
                          </p>
                          <Link
                            to={`/products/${product.slug}`}
                            className="text-[15px] leading-5 font-semibold tracking-[0.02em] text-shop-ink hover:text-biscay-800"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            disabled={product.status !== "ACTIVE"}
                            onClick={() => addToCart(asItem(product))}
                            className="mt-auto flex h-10 items-center justify-center gap-2 rounded-full bg-biscay-900 text-sm font-bold tracking-[0.024em] text-snow uppercase transition-colors hover:bg-biscay active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
                          >
                            <Icon name="cart" size={18} />
                            {product.status === "ACTIVE"
                              ? "U korpu"
                              : "Nedostupno"}
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                  {/* prazno mjesto – pokazuje da se može dodati još */}
                  {canAddMore && (
                    <th
                      scope="col"
                      className="w-[220px] p-0 pb-4 pl-4 align-top font-normal lg:w-auto lg:pl-5"
                    >
                      <a
                        href="#prijedlozi"
                        className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-shop-mute p-4 text-center text-sm font-semibold text-biscay transition-colors hover:border-biscay hover:bg-shop-card"
                      >
                        <span className="grid size-12 place-items-center rounded-full bg-biscay text-aqua">
                          <Icon name="plus" />
                        </span>
                        Dodaj proizvod
                        <span className="font-normal text-shop-body">
                          samo iz kategorije {categoryName}
                        </span>
                      </a>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {visibleRows.map((row) => {
                  const marked = row.differs && items.length > 1;
                  const cell = cn(
                    "border-t border-shop-line py-3.5 text-[15px] leading-5 tracking-[0.02em]",
                    marked && "bg-aqua/10",
                  );
                  return (
                    <tr key={row.label}>
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-10 border-t border-shop-line bg-snow py-3.5 pr-3 text-[15px] leading-5 font-normal tracking-[0.02em] text-shop-body",
                          marked && "bg-[#e6fffd] font-semibold text-biscay",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {marked && (
                            <span
                              aria-hidden="true"
                              className="size-2 shrink-0 rounded-full bg-aqua ring-1 ring-biscay"
                            />
                          )}
                          {row.label}
                          {marked && (
                            <span className="sr-only"> (razlikuje se)</span>
                          )}
                        </span>
                      </th>
                      {row.values.map((value, i) => (
                        <td
                          key={items[i].slug}
                          className={cn(
                            cell,
                            "pr-2 pl-7 lg:pl-8",
                            marked
                              ? "font-semibold text-biscay"
                              : "text-shop-ink",
                          )}
                        >
                          {value}
                        </td>
                      ))}
                      {canAddMore && <td className={cell} />}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Reveal>

          {/* ---------- Prijedlozi iz iste kategorije ---------- */}
          {canAddMore && (
            <section
              id="prijedlozi"
              className="flex scroll-mt-28 flex-col gap-6"
            >
              <h2 className="ns-display ns-h3">
                Dodajte još iz kategorije {categoryName}
              </h2>
              {visibleSuggestions.length === 0 ? (
                <p className="ns-body">
                  Svi proizvodi ove kategorije su već u poređenju.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleSuggestions.map((product, i) => (
                    <Reveal as="li" key={product.slug} index={i % 3}>
                      <div className="flex items-center gap-4 rounded-xl bg-shop-card p-3">
                        <ProductThumb
                          imagePath={product.imagePath}
                          categoryIcon={product.categoryIcon}
                          name={product.name}
                          tint="ice"
                          className="size-[72px] shrink-0 rounded-lg"
                          mediaClassName="p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/products/${product.slug}`}
                            className="block truncate font-semibold text-shop-ink hover:text-biscay-800"
                          >
                            {product.name}
                          </Link>
                          <p className="text-sm text-shop-body">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Dodaj u poređenje: ${product.name}`}
                          title="Dodaj u poređenje"
                          onClick={() => toggleCompare(asItem(product))}
                          className="ns-round size-11 shrink-0 border border-biscay-800 text-biscay-800 [--round-fill:var(--ns-blue-800)]"
                        >
                          <Icon
                            name="plus"
                            size={20}
                            className="ns-round-icon"
                          />
                        </button>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </ShopSection>
  );
}
