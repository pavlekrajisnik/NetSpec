import { Parallax } from "@/components/shop/motion/parallax";
import { Reveal } from "@/components/shop/motion/reveal";
import { SplitText } from "@/components/shop/motion/split-text";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopBadge } from "@/components/shop/ui/badge";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { RoundButton } from "@/components/shop/ui/round-button";
import { ShopSection } from "@/components/shop/ui/section";
import { ProductThumb } from "@/components/shop/product/product-thumb";
import { featuredHotspots } from "@/data/site";
import { fetchFeatured } from "@/lib/catalog-api";
import { formatPrice } from "@/lib/format";
import type { ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { useEffect, useState } from "react";
import { Link } from "react-router";

/** Istaknuti proizvod (Figma: "Floating Hammock" blok) sa tačkama koje objašnjavaju detalje. */
export function Featured() {
  const { addToCart, wishlist, toggleWish } = useShopUi();
  const [openSpot, setOpenSpot] = useState<number | null>(null);
  const [product, setProduct] = useState<ShopProductListItem | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchFeatured(1)
      .then((items) => {
        if (!cancelled) {
          setProduct(items[0] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProduct(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Dok nema izdvojenog proizvoda, sekcija se ne prikazuje
  if (product === null) {
    return null;
  }

  const wished = wishlist.includes(product.slug);

  const item = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: product.categorySlug,
    categoryName: product.categoryName,
  };

  return (
    <ShopSection>
      <div className="grid overflow-hidden rounded-xl bg-shop-card lg:min-h-[666px] lg:grid-cols-2">
        {/* Slika sa hotspot tačkama */}
        <div className="relative min-h-[360px] lg:min-h-0">
          <Reveal variant="clip" className="absolute inset-0">
            <ProductThumb
              imagePath={product.imagePath}
              categoryIcon={product.categoryIcon}
              name={product.name}
              tint="sky"
              className="h-full rounded-xl"
            >
              {/* veliki krug u pozadini koji se pri skrolu kreće sporije od uređaja */}
              <Parallax
                distance={50}
                className="absolute inset-0 -z-10 grid place-items-center"
              >
                <span className="aspect-square w-[78%] rounded-full bg-white/45" />
              </Parallax>
            </ProductThumb>
          </Reveal>

          {/* okvir istih proporcija kao crtež (4:3) → tačke ostaju na mjestu na svakoj širini ekrana */}
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="relative aspect-[4/3] w-full">
              {product.imagePath === null &&
                featuredHotspots.map((spot, i) => (
                  <button
                    key={spot.title}
                    type="button"
                    aria-expanded={openSpot === i}
                    aria-label={`${spot.title}: ${spot.text}`}
                    onClick={() => setOpenSpot(openSpot === i ? null : i)}
                    onBlur={() => setOpenSpot(null)}
                    className="ns-hotspot pointer-events-auto absolute z-10 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  >
                    <span className="ns-hotspot-dot relative block size-4 rounded-full border-2 border-white bg-aqua shadow-[0_0_0_1px_#112860]" />
                    <span
                      className={cn(
                        "ns-hotspot-tip absolute top-full z-10 mt-3 block w-[210px] rounded-xl bg-biscay p-3 text-left text-snow shadow-[0_20px_40px_-20px_rgba(17,40,96,0.8)]",
                        spot.x > 60 ? "right-0" : "left-0",
                      )}
                    >
                      <span className="block text-sm font-semibold">
                        {spot.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-[18px] text-white/75">
                        {spot.text}
                      </span>
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Tekst i kupovina */}
        <div className="relative flex flex-col justify-center gap-8 p-5 py-8 lg:px-16 lg:py-14">
          <div className="absolute top-5 right-5 flex gap-2 lg:top-6 lg:right-6">
            <RoundButton
              icon="heart"
              label={wished ? "Ukloni iz liste želja" : "Sačuvaj u listu želja"}
              size={40}
              iconSize={18}
              tone="glass"
              onClick={() => toggleWish(item)}
              className={cn(wished && "text-persimmon")}
            />
            <Link
              to={`/products/${product.slug}`}
              aria-label="Otvori stranicu proizvoda"
              title="Otvori stranicu proizvoda"
              className="ns-round size-10 border border-shop-line bg-white/70 text-biscay"
            >
              <Icon name="eye" size={18} className="ns-round-icon" />
            </Link>
          </div>

          <div className="flex flex-col items-start gap-5">
            <Reveal>
              <ShopBadge
                icon={<Icon name="check" size={14} strokeWidth={2.4} />}
              >
                Na stanju
              </ShopBadge>
            </Reveal>
            <SplitText
              text={product.name}
              className="ns-display ns-h2 max-lg:pr-20"
            />
            {product.shortDescription !== null && (
              <Reveal as="p" delay={150} className="ns-body">
                {product.shortDescription}
              </Reveal>
            )}
            <ul className="flex flex-col gap-2.5">
              {product.keySpecs.map((spec, i) => (
                <Reveal
                  as="li"
                  key={spec.name}
                  index={i}
                  delay={250}
                  className="flex items-center gap-3 text-base tracking-[0.03em] text-shop-ink"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-biscay text-aqua">
                    <Icon name="check" size={14} strokeWidth={2.6} />
                  </span>
                  {spec.name}: {spec.value}
                </Reveal>
              ))}
            </ul>
          </div>

          <Reveal delay={350} className="flex flex-col gap-6">
            <p className="ns-display flex items-baseline gap-3 text-[44px] leading-none tracking-[0.02em]">
              {formatPrice(product.price)}
            </p>
            <ShopButton
              variant="secondary"
              block
              onClick={() => addToCart(item)}
            >
              Dodaj u korpu
            </ShopButton>
          </Reveal>
        </div>
      </div>
    </ShopSection>
  );
}
