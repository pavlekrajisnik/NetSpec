import { PageMeta } from "@/components/shared/page-meta";
import { Reveal } from "@/components/shop/motion/reveal";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopButton } from "@/components/shop/ui/button";
import { EmptyState } from "@/components/shop/ui/empty-state";
import { Icon } from "@/components/shop/ui/icon";
import { PageIntro } from "@/components/shop/ui/page-intro";
import { Quantity } from "@/components/shop/ui/quantity";
import { ShopSection } from "@/components/shop/ui/section";
import { ProductThumb } from "@/components/shop/product/product-thumb";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types/cart";
import { cn } from "@/utils";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";

function countLabel(count: number) {
  if (count === 1) return "1 artikal";
  if (count >= 2 && count <= 4) return `${count} artikla`;
  return `${count} artikala`;
}

/** Tekst za proizvod koji se više ne može kupiti. */
function unavailableLabel(item: CartItem) {
  return item.status === "ARCHIVED"
    ? "Više nije u ponudi"
    : "Trenutno nedostupno";
}

/** Korpa: /cart (K-10, bez prijave) */
export default function CartPage() {
  const { cart, setCartQuantity, removeFromCart, clearCart, notify } =
    useShopUi();

  if (!cart) {
    return (
      <ShopSection className="!pt-6">
        <PageMeta title="Korpa – NetSpec" description="Pregled korpe." />
        <PageIntro title="Korpa" />
        <p className="mt-8 text-sm text-shop-mute">Učitavanje…</p>
      </ShopSection>
    );
  }

  // Obračun stiže sa servera (CartPricing); ovdje se samo prikazuje
  const {
    items,
    itemCount,
    subtotal,
    shippingCost,
    total,
    freeShippingThreshold,
    maxQuantity,
    hasUnavailableItems,
  } = cart;
  const freeShipping = shippingCost === 0;
  const shippingProgress = Math.min(1, subtotal / freeShippingThreshold);

  return (
    <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-12">
      <PageMeta
        title="Korpa – NetSpec"
        description="Pregled proizvoda u korpi."
      />
      <PageIntro
        title="Korpa"
        subtitle={items.length > 0 ? countLabel(itemCount) : undefined}
        actions={
          items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="ns-link ns-link-hidden text-base font-semibold text-biscay"
            >
              Isprazni korpu
            </button>
          )
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon="bag"
          title="Korpa je prazna"
          text="Dodajte proizvode u korpu i ovdje ćete vidjeti pregled narudžbe i ukupnu cijenu."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_424px] lg:gap-5">
          <div className="flex flex-col gap-5">
            {hasUnavailableItems && (
              <p
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-persimmon/30 bg-persimmon/5 p-4 text-sm leading-5 text-shop-ink"
              >
                <span
                  aria-hidden="true"
                  className="grid size-5 shrink-0 place-items-center rounded-full bg-persimmon text-xs font-bold text-snow"
                >
                  !
                </span>
                Neki proizvodi u korpi trenutno nisu dostupni i ne ulaze u
                obračun. Uklonite ih da biste nastavili na plaćanje.
              </p>
            )}

            {/* ---------- Stavke ---------- */}
            <ul className="flex flex-col">
              {items.map((item, i) => {
                const href =
                  item.status === "ARCHIVED" ? null : `/products/${item.slug}`;

                return (
                  <li
                    key={item.productId}
                    className="ns-card-in flex gap-4 border-b border-shop-line py-5 first:pt-0 lg:gap-6"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <ThumbLink href={href} name={item.name}>
                      <ProductThumb
                        imagePath={item.imagePath}
                        categoryIcon={item.categoryIcon}
                        name={item.name}
                        className={cn(
                          "size-[96px] lg:size-[140px]",
                          !item.isAvailable && "opacity-50 grayscale",
                        )}
                        mediaClassName="p-2 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:scale-110"
                      />
                    </ThumbLink>

                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
                            {item.manufacturerName}
                          </p>
                          <h2 className="text-[17px] leading-6 font-semibold tracking-[0.024em] text-shop-ink">
                            {href ? (
                              <Link
                                to={href}
                                className="ns-card-title hover:bg-[length:100%_1px]"
                              >
                                {item.name}
                              </Link>
                            ) : (
                              item.name
                            )}
                          </h2>
                          <p className="truncate font-mono text-[13px] leading-5 text-shop-body">
                            {item.sku}
                            {item.keySpecs.length > 0 &&
                              ` · ${item.keySpecs.map((spec) => spec.value).join(" · ")}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Ukloni iz korpe: ${item.name}`}
                          title="Ukloni iz korpe"
                          onClick={async () => {
                            if (await removeFromCart(item.productId)) {
                              notify("Uklonjeno iz korpe", item.name);
                            }
                          }}
                          className="grid size-10 shrink-0 place-items-center rounded-full text-shop-body transition-colors hover:bg-persimmon/10 hover:text-persimmon"
                        >
                          <Icon name="trash" size={20} />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        {item.isAvailable ? (
                          <Quantity
                            value={item.quantity}
                            max={maxQuantity}
                            onChange={(value) =>
                              setCartQuantity(item.productId, value)
                            }
                          />
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-full bg-persimmon/10 px-4 py-2 text-sm font-semibold text-persimmon">
                            <span className="size-2 rounded-full bg-persimmon" />
                            {unavailableLabel(item)}
                          </span>
                        )}
                        <p className="text-right">
                          {/* key → iznos "uskoči" kad se promijeni */}
                          <span
                            key={item.quantity}
                            className={cn(
                              "ns-tick block text-lg font-semibold tabular-nums",
                              item.isAvailable
                                ? "text-shop-ink"
                                : "text-shop-mute line-through",
                            )}
                          >
                            {formatPrice(item.lineTotal)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="block text-[13px] text-shop-body">
                              {formatPrice(item.unitPrice)} / kom
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---------- Pregled narudžbe ---------- */}
          <Reveal
            as="div"
            className="rounded-xl bg-shop-card p-6 lg:sticky lg:top-[112px] lg:p-8"
          >
            <h2 className="ns-display ns-h3">Pregled narudžbe</h2>

            <div className="mt-6 rounded-xl bg-snow p-4">
              <p className="flex items-center gap-2 text-sm leading-5 tracking-[0.02em] text-shop-ink">
                <Icon
                  name="truck"
                  size={20}
                  className="shrink-0 text-biscay-800"
                />
                {freeShipping
                  ? "Ostvarili ste besplatnu dostavu."
                  : `Još ${formatPrice(freeShippingThreshold - subtotal)} do besplatne dostave.`}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-shop-line">
                <div
                  className="h-full origin-left rounded-full bg-biscay-800 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transform: `scaleX(${shippingProgress})` }}
                />
              </div>
            </div>

            <dl className="mt-6 flex flex-col gap-3 text-base tracking-[0.02em]">
              <div className="flex justify-between gap-4">
                <dt className="text-shop-body">Međuzbir</dt>
                <dd className="font-semibold text-shop-ink tabular-nums">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-shop-body">Dostava</dt>
                <dd className="font-semibold text-shop-ink tabular-nums">
                  {freeShipping ? "Besplatno" : formatPrice(shippingCost)}
                </dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-shop-line pt-5">
                <dt className="text-lg font-semibold text-shop-ink">Ukupno</dt>
                <dd
                  key={total}
                  className="ns-tick ns-display text-[40px] leading-none tracking-[0.02em] tabular-nums"
                >
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-right text-[13px] text-shop-body">
              PDV je uračunat u cijenu.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <ShopButton
                block
                disabled={hasUnavailableItems}
                onClick={() =>
                  notify(
                    "Plaćanje stiže uskoro",
                    "Checkout (K-11) je sljedeći korak projekta.",
                  )
                }
              >
                Nastavi na plaćanje
              </ShopButton>
              <Link
                to="/proizvodi"
                className="ns-link ns-link-hidden mx-auto text-base font-semibold text-biscay"
              >
                Nastavi kupovinu
              </Link>
            </div>
          </Reveal>
        </div>
      )}
    </ShopSection>
  );
}

/** Slika vodi na proizvod; arhiviran proizvod nema stranicu, pa ni link. */
function ThumbLink({
  href,
  name,
  children,
}: {
  href: string | null;
  name: string;
  children: ReactNode;
}) {
  const className = "group/row shrink-0 overflow-hidden rounded-xl";

  return href ? (
    <Link to={href} aria-label={name} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}
