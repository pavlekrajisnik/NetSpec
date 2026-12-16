import { Reveal } from "@/components/shop/motion/reveal";
import { SplitText } from "@/components/shop/motion/split-text";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopBadge } from "@/components/shop/ui/badge";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { Quantity } from "@/components/shop/ui/quantity";
import { CART_MAX_QUANTITY, purchasePerks } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { formatSpecValue } from "@/lib/spec";
import type { ShopProductDetail } from "@/types/shop";
import { cn } from "@/utils";
import type { Ref } from "react";

// Ikone se vrte u krug po osobinama; u bazi ne postoji podatak o ikoni atributa
const featureIcons = ["wifi", "bolt", "cpu", "clock"] as const;

type PurchasePanelProps = {
  product: ShopProductDetail;
  quantity: number;
  onQuantityChange: (value: number) => void;
  /** Ref na red sa dugmetom – stranica prati kad on izađe iz ekrana (mobilna traka za kupovinu). */
  buyRowRef: Ref<HTMLDivElement>;
};

/** Desna kolona stranice proizvoda: naziv, cijena, osobine, količina i kupovina. */
export function PurchasePanel({
  product,
  quantity,
  onQuantityChange,
  buyRowRef,
}: PurchasePanelProps) {
  const { addToCart, wishlist, toggleWish, compare, toggleCompare } =
    useShopUi();
  const available = product.status === "ACTIVE";
  const wished = wishlist.includes(product.slug);
  const compared = compare.includes(product.slug);

  // Prve četiri specifikacije se prikazuju kao pločice osobina
  const features = product.specValues.slice(0, 4);

  const item = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: product.categorySlug,
    categoryName: product.categoryName,
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <Reveal className="flex flex-wrap gap-2">
          <ShopBadge
            icon={
              <span
                className={cn(
                  "size-2 rounded-full",
                  available ? "bg-emerald-500" : "bg-shop-mute",
                )}
              />
            }
          >
            {available ? "Na stanju" : "Trenutno nedostupno"}
          </ShopBadge>
          {product.isFeatured && <ShopBadge>Izdvojeno</ShopBadge>}
        </Reveal>

        <div className="flex flex-col gap-4">
          <Reveal
            delay={80}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-base tracking-[0.03em] text-shop-body">
              Šifra artikla:{" "}
              <span className="font-semibold text-shop-ink">{product.sku}</span>
            </p>
            <div className="flex gap-4 text-sm font-semibold text-biscay">
              <button
                type="button"
                aria-pressed={compared}
                onClick={() => toggleCompare(item)}
                className="ns-link ns-link-hidden gap-1.5"
              >
                <Icon
                  key={String(compared)}
                  name="scale"
                  size={18}
                  className={cn(compared && "ns-pop text-biscay-800")}
                />
                {compared ? "U poređenju" : "Uporedi"}
              </button>
              <button
                type="button"
                aria-pressed={wished}
                onClick={() => toggleWish(item)}
                className="ns-link ns-link-hidden gap-1.5"
              >
                <Icon
                  key={String(wished)}
                  name="heart"
                  size={18}
                  className={cn(
                    wished && "ns-pop fill-persimmon text-persimmon",
                  )}
                />
                {wished ? "Sačuvano" : "Sačuvaj"}
              </button>
            </div>
          </Reveal>

          <SplitText
            as="h1"
            text={product.name}
            play
            className="ns-display ns-h2"
          />

          <Reveal
            delay={200}
            as="p"
            className="ns-display flex items-baseline gap-3 text-[40px] leading-none tracking-[0.02em] lg:text-[44px]"
          >
            {formatPrice(product.price)}
          </Reveal>
        </div>

        <hr className="border-shop-line" />

        {product.shortDescription !== null && (
          <Reveal as="p" delay={260} className="ns-body">
            {product.shortDescription}
          </Reveal>
        )}

        {features.length > 0 && (
          <ul className="grid max-w-[424px] grid-cols-2 gap-4">
            {features.map((feature, i) => (
              <Reveal
                as="li"
                key={feature.definitionId}
                index={i}
                delay={300}
                className="group/f flex h-[72px] items-center gap-3 rounded-xl bg-shop-card px-4 transition-colors duration-500 hover:bg-biscay hover:text-snow lg:px-6"
              >
                <Icon
                  name={featureIcons[i % featureIcons.length]}
                  size={32}
                  strokeWidth={1.4}
                  className="shrink-0 text-biscay-800 transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/f:scale-110 group-hover/f:text-aqua"
                />
                <span className="min-w-0 text-xs leading-[14px] font-semibold tracking-[0.1em] uppercase">
                  {feature.name}: {formatSpecValue(feature)}
                </span>
              </Reveal>
            ))}
          </ul>
        )}
      </div>

      <Reveal delay={360}>
        <div ref={buyRowRef} className="flex gap-3 lg:gap-6">
          <Quantity
            value={quantity}
            onChange={onQuantityChange}
            max={CART_MAX_QUANTITY}
          />
          <ShopButton
            variant="secondary"
            block
            disabled={!available}
            onClick={() => addToCart(item, quantity)}
            className="min-w-0 px-4"
          >
            {available ? "Dodaj u korpu" : "Nedostupno"}
          </ShopButton>
        </div>
      </Reveal>

      <Reveal
        as="ul"
        delay={420}
        className="flex flex-col gap-5 rounded-xl bg-shop-card p-6"
      >
        {purchasePerks.map((perk) => (
          <li
            key={perk.label}
            className="flex items-center gap-3 text-base leading-[22px] tracking-[0.03em] text-shop-ink"
          >
            <Icon name={perk.icon} className="shrink-0 text-biscay-800" />
            {perk.label}
          </li>
        ))}
      </Reveal>
    </div>
  );
}
