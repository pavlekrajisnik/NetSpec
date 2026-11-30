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
import { FREE_SHIPPING_FROM, SHIPPING_PRICE } from "@/data/site";
import { useProductsBySlugs } from "@/hooks/use-catalog";
import { formatPrice } from "@/lib/format";
import type { ShopProductListItem } from "@/types/shop";
import type { CSSProperties } from "react";
import { Link } from "react-router";

type Row = { product: ShopProductListItem; quantity: number };

function countLabel(count: number) {
  if (count === 1) return "1 artikal";
  if (count >= 2 && count <= 4) return `${count} artikla`;
  return `${count} artikala`;
}

/** Korpa: /cart */
export default function CartPage() {
  const {
    cart,
    cartCount,
    setCartQuantity,
    removeFromCart,
    clearCart,
    notify,
  } = useShopUi();

  // Korpa pamti samo slug i količinu; podatke o proizvodu tražimo iz baze
  const { products } = useProductsBySlugs(cart.map((line) => line.slug));

  const rows: Row[] = [];
  for (const line of cart) {
    const product = products.find((item) => item.slug === line.slug);
    if (product) rows.push({ product, quantity: line.quantity });
  }

  // Obračun – sve se računa iz stanja, pa se pri svakoj promjeni količine samo ponovo iscrta
  const subtotal = rows.reduce(
    (sum, row) => sum + row.product.price * row.quantity,
    0,
  );
  const freeShipping = subtotal >= FREE_SHIPPING_FROM;
  const shipping = freeShipping ? 0 : SHIPPING_PRICE;
  const total = subtotal + shipping;
  const shippingProgress = Math.min(1, subtotal / FREE_SHIPPING_FROM);

  return (
    <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-12">
      <PageMeta
        title="Korpa – NetSpec"
        description="Pregled proizvoda u korpi."
      />
      <PageIntro
        title="Korpa"
        subtitle={rows.length > 0 ? countLabel(cartCount) : undefined}
        actions={
          rows.length > 0 && (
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

      {rows.length === 0 ? (
        <EmptyState
          icon="bag"
          title="Korpa je prazna"
          text="Dodajte proizvode u korpu i ovdje ćete vidjeti pregled narudžbe i ukupnu cijenu."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_424px] lg:gap-5">
          {/* ---------- Stavke ---------- */}
          <ul className="flex flex-col">
            {rows.map(({ product, quantity }, i) => (
              <li
                key={product.slug}
                className="ns-card-in flex gap-4 border-b border-shop-line py-5 first:pt-0 lg:gap-6"
                style={{ "--i": i } as CSSProperties}
              >
                <Link
                  to={`/products/${product.slug}`}
                  aria-label={product.name}
                  className="group/row shrink-0 overflow-hidden rounded-xl"
                >
                  <ProductThumb
                    imagePath={product.imagePath}
                    categoryIcon={product.categoryIcon}
                    name={product.name}
                    className="size-[96px] lg:size-[140px]"
                    mediaClassName="p-2 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:scale-110"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
                        {product.manufacturerName}
                      </p>
                      <h2 className="text-[17px] leading-6 font-semibold tracking-[0.024em] text-shop-ink">
                        <Link
                          to={`/products/${product.slug}`}
                          className="ns-card-title hover:bg-[length:100%_1px]"
                        >
                          {product.name}
                        </Link>
                      </h2>
                      <p className="truncate text-[13px] leading-5 tracking-[0.03em] text-shop-body">
                        {product.keySpecs.map((spec) => spec.value).join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Ukloni iz korpe: ${product.name}`}
                      title="Ukloni iz korpe"
                      onClick={() => {
                        removeFromCart(product.slug);
                        notify("Uklonjeno iz korpe", product.name);
                      }}
                      className="grid size-10 shrink-0 place-items-center rounded-full text-shop-body transition-colors hover:bg-persimmon/10 hover:text-persimmon"
                    >
                      <Icon name="trash" size={20} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <Quantity
                      value={quantity}
                      onChange={(value) => setCartQuantity(product.slug, value)}
                    />
                    <p className="text-right">
                      {/* key → iznos "uskoči" kad se promijeni */}
                      <span
                        key={quantity}
                        className="ns-tick block text-lg font-semibold text-shop-ink tabular-nums"
                      >
                        {formatPrice(product.price * quantity)}
                      </span>
                      {quantity > 1 && (
                        <span className="block text-[13px] text-shop-body">
                          {formatPrice(product.price)} / kom
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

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
                  : `Još ${formatPrice(FREE_SHIPPING_FROM - subtotal)} do besplatne dostave.`}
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
                <dt className="text-shop-body">
                  Međuzbir ({countLabel(cartCount)})
                </dt>
                <dd className="font-semibold text-shop-ink tabular-nums">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-shop-body">Dostava</dt>
                <dd className="font-semibold text-shop-ink tabular-nums">
                  {freeShipping ? "Besplatno" : formatPrice(shipping)}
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
                onClick={() =>
                  notify(
                    "Plaćanje stiže uskoro",
                    "Narudžba i plaćanje dolaze u narednoj fazi projekta.",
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
