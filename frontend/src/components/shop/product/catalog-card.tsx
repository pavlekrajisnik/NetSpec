import { formatPrice } from "@/lib/format";
import type { ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useShopUi } from "../shop-ui-context";
import { ShopBadge } from "../ui/badge";
import { Icon } from "../ui/icon";
import { ProductThumb } from "./product-thumb";

type CatalogCardProps = {
  product: ShopProductListItem;
  className?: string;
};

/** Kartica proizvoda u katalogu; podaci dolaze iz baze. */
export function CatalogCard({ product, className }: CatalogCardProps) {
  const { addToCart, wishlist, toggleWish, compare, toggleCompare } =
    useShopUi();
  const [added, setAdded] = useState(false);
  const timer = useRef(0);

  const href = `/products/${product.slug}`;
  const available = product.status === "ACTIVE";
  const wished = wishlist.includes(product.slug);
  const compared = compare.includes(product.slug);

  // Korpa, želje i poređenje traže samo ovih nekoliko podataka
  const item = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: product.categorySlug,
    categoryName: product.categoryName,
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleAdd() {
    // Oznaka "dodano" samo ako je server zaista dodao proizvod
    if (!(await addToCart(item))) return;
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <article
      className={cn(
        "ns-card group relative flex h-full flex-col rounded-xl bg-shop-card",
        className,
      )}
    >
      <div className="relative">
        <Link
          to={href}
          aria-label={product.name}
          className="block overflow-hidden rounded-xl"
        >
          <ProductThumb
            imagePath={product.imagePath}
            categoryIcon={product.categoryIcon}
            name={product.name}
            className={cn(
              "aspect-[313/312] w-full",
              !available && "opacity-60 grayscale-[0.6]",
            )}
            mediaClassName="ns-card-media p-6"
          >
            <span
              aria-hidden="true"
              className="ns-card-shine absolute inset-0"
            />
          </ProductThumb>
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
          {!available && (
            <ShopBadge className="border-biscay bg-biscay text-snow">
              Nedostupno
            </ShopBadge>
          )}
          {product.isFeatured && available && <ShopBadge>Izdvojeno</ShopBadge>}
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            aria-pressed={wished}
            aria-label={
              wished ? "Ukloni iz liste želja" : "Sačuvaj u listu želja"
            }
            title={wished ? "Ukloni iz liste želja" : "Sačuvaj u listu želja"}
            onClick={() => toggleWish(item)}
            className={cn(
              "ns-card-quick grid size-10 place-items-center rounded-full border border-shop-line bg-white/80 text-biscay backdrop-blur-sm transition-colors hover:border-biscay",
              wished && "is-on",
            )}
          >
            <Icon
              key={String(wished)}
              name="heart"
              size={20}
              className={cn(wished && "ns-pop fill-persimmon text-persimmon")}
            />
          </button>
          <button
            type="button"
            aria-pressed={compared}
            aria-label={compared ? "Ukloni iz poređenja" : "Dodaj u poređenje"}
            title={compared ? "Ukloni iz poređenja" : "Dodaj u poređenje"}
            onClick={() => toggleCompare(item)}
            className={cn(
              "ns-card-quick grid size-10 place-items-center rounded-full border backdrop-blur-sm transition-colors delay-[40ms]",
              compared
                ? "is-on border-biscay bg-biscay text-aqua"
                : "border-shop-line bg-white/80 text-biscay hover:border-biscay",
            )}
          >
            <Icon
              key={String(compared)}
              name="scale"
              size={20}
              className={cn(compared && "ns-pop")}
            />
          </button>
        </div>
      </div>

      <div className="flex flex-1 justify-between gap-3 px-3 pt-5 pb-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="text-[13px] leading-5 tracking-[0.03em] text-shop-mute">
            {product.manufacturerName}
          </p>
          <h3 className="text-[17px] leading-6 font-semibold tracking-[0.024em] text-shop-ink">
            <Link to={href} className="ns-card-title">
              {product.name}
            </Link>
          </h3>
          {product.keySpecs.length > 0 && (
            <p className="truncate text-[13px] leading-5 tracking-[0.03em] text-shop-body">
              {product.keySpecs.map((spec) => spec.value).join(" · ")}
            </p>
          )}
          <p className="text-[17px] leading-6 font-medium tracking-[0.024em] text-shop-ink">
            {formatPrice(product.price)}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!available}
          aria-label={
            available
              ? `Dodaj u korpu: ${product.name}`
              : `${product.name} trenutno nije dostupan`
          }
          className={cn(
            "ns-card-cta grid size-[52px] shrink-0 place-items-center self-end rounded-full text-snow hover:scale-110 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
            added ? "bg-aqua text-biscay" : "bg-biscay-900 hover:bg-biscay",
          )}
        >
          {added ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="ns-pop"
            >
              <path
                className="ns-check-path"
                d="m5 12.5 4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <Icon name="cart" size={20} />
          )}
        </button>
      </div>
    </article>
  );
}
