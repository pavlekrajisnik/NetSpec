import { PageMeta } from "@/components/shared/page-meta";
import { Reveal } from "@/components/shop/motion/reveal";
import { ProductRail } from "@/components/shop/product/product-rail";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { ShopSection } from "@/components/shop/ui/section";
import { categoryLabels, findProduct, products } from "@/data/shop";
import { formatPrice } from "@/lib/format";
import { cn } from "@/utils";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { Gallery } from "./parts/gallery";
import { ProductInfo } from "./parts/product-info";
import { PurchasePanel } from "./parts/purchase-panel";
import { Reviews } from "./parts/reviews";

/** Stranica jednog proizvoda: /products/:slug */
export default function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug);
  const { addToCart } = useShopUi();
  const [quantity, setQuantity] = useState(1);

  // Mobilna traka za kupovinu pojavi se kad glavno dugme "Dodaj u korpu" izađe iz ekrana
  const buyRowRef = useRef<HTMLDivElement>(null);
  const [pastBuyRow, setPastBuyRow] = useState(false);

  useEffect(() => {
    const row = buyRowRef.current;
    if (!row) return;
    const observer = new IntersectionObserver(([entry]) => {
      // "prošli smo ga" = nije vidljiv I nalazi se iznad gornje ivice ekrana
      setPastBuyRow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [product?.slug]);

  if (!product) {
    return (
      <ShopSection className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <PageMeta title="Proizvod nije pronađen – NetSpec" description="Traženi proizvod ne postoji." />
        <h1 className="ns-display ns-h2">Proizvod nije pronađen</h1>
        <p className="ns-body max-w-md">Možda je uklonjen iz ponude ili je adresa pogrešno upisana.</p>
        <ShopButton to="/">Nazad na početnu</ShopButton>
      </ShopSection>
    );
  }

  const others = products.filter((item) => item.slug !== product.slug);
  const available = product.status === "ACTIVE";

  return (
    <>
      <PageMeta title={`${product.name} – NetSpec`} description={product.summary} />

      <ShopSection className="!pt-6">
        <Reveal variant="fade">
          <nav aria-label="Putanja" className="flex flex-wrap items-center gap-2 text-sm leading-6 tracking-[0.03em] text-shop-body">
            <Link to="/" className="ns-link ns-link-hidden hover:text-biscay">
              Početna
            </Link>
            <Icon name="chevron-down" size={14} className="-rotate-90" />
            <Link to="/#kategorije" className="ns-link ns-link-hidden hover:text-biscay">
              {categoryLabels[product.category]}
            </Link>
            <Icon name="chevron-down" size={14} className="-rotate-90" />
            <span aria-current="page" className="font-semibold text-biscay">
              {product.name}
            </span>
          </nav>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-2 lg:gap-5">
          <Gallery product={product} />
          {/* desna kolona "prati" skrol dok prolaziš kroz galeriju (sticky) */}
          <div className="min-w-0 lg:sticky lg:top-[112px] lg:self-start lg:pl-5 xl:pl-0">
            <PurchasePanel
              product={product}
              quantity={quantity}
              onQuantityChange={setQuantity}
              buyRowRef={buyRowRef}
            />
          </div>
        </div>

        <ProductInfo product={product} />
      </ShopSection>

      <ShopSection>
        <ProductRail title="Često kupljeno zajedno" products={others.slice(0, 8)} />
      </ShopSection>

      <Reviews product={product} />

      <ShopSection>
        <ProductRail title="Možda vam se dopadne" products={[...others].reverse().slice(0, 8)} />
      </ShopSection>

      {/* Mobilna traka za kupovinu */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-shop-line bg-snow/95 px-5 py-3 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden",
          pastBuyRow ? "translate-y-0" : "translate-y-full",
        )}
        inert={!pastBuyRow}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-shop-ink">{product.name}</p>
          <p className="text-sm text-shop-body">{formatPrice(product.price * quantity)}</p>
        </div>
        <ShopButton variant="secondary" disabled={!available} onClick={() => addToCart(product, quantity)} className="px-6">
          U korpu
        </ShopButton>
      </div>
    </>
  );
}
