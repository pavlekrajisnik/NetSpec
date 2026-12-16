import { PageMeta } from "@/components/shared/page-meta";
import { Reveal } from "@/components/shop/motion/reveal";
import { ProductRail } from "@/components/shop/product/product-rail";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { ShopSection } from "@/components/shop/ui/section";
import { Spinner } from "@/components/ui/spinner";
import { fetchProduct, fetchProducts } from "@/lib/catalog-api";
import { formatPrice } from "@/lib/format";
import type { ShopProductDetail, ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { Gallery } from "./parts/gallery";
import { ProductInfo } from "./parts/product-info";
import { PurchasePanel } from "./parts/purchase-panel";

/** Stranica jednog proizvoda: /products/:slug */
export default function ProductPage() {
  const { slug } = useParams();
  const { addToCart } = useShopUi();

  const [product, setProduct] = useState<ShopProductDetail | null>(null);
  const [related, setRelated] = useState<ShopProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  // Mobilna traka za kupovinu pojavi se kad glavno dugme "Dodaj u korpu" izađe iz ekrana
  const buyRowRef = useRef<HTMLDivElement>(null);
  const [pastBuyRow, setPastBuyRow] = useState(false);

  useEffect(() => {
    if (slug === undefined) {
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setQuantity(1);

      try {
        const loaded = await fetchProduct(slug);

        if (cancelled) {
          return;
        }

        setProduct(loaded);

        // Srodni proizvodi: ista kategorija, bez ovog proizvoda
        const result = await fetchProducts(
          new URLSearchParams({
            category: loaded.categorySlug,
            pageSize: "12",
          }),
        );

        if (!cancelled) {
          setRelated(result.items.filter((item) => item.slug !== loaded.slug));
        }
      } catch {
        if (!cancelled) {
          setProduct(null);
          setRelated([]);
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
  }, [slug]);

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

  if (isLoading) {
    return (
      <ShopSection className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="size-8" />
      </ShopSection>
    );
  }

  if (product === null) {
    return (
      <ShopSection className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <PageMeta
          title="Proizvod nije pronađen – NetSpec"
          description="Traženi proizvod ne postoji."
        />
        <h1 className="ns-display ns-h2">Proizvod nije pronađen</h1>
        <p className="ns-body max-w-md">
          Možda je uklonjen iz ponude ili je adresa pogrešno upisana.
        </p>
        <ShopButton to="/proizvodi">Pogledaj sve proizvode</ShopButton>
      </ShopSection>
    );
  }

  const available = product.status === "ACTIVE";

  const item = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: product.categorySlug,
    categoryName: product.categoryName,
  };

  return (
    <>
      <PageMeta
        title={`${product.name} – NetSpec`}
        description={product.shortDescription ?? product.name}
      />

      <ShopSection className="!pt-6">
        <Reveal variant="fade">
          <nav
            aria-label="Putanja"
            className="flex flex-wrap items-center gap-2 text-sm leading-6 tracking-[0.03em] text-shop-body"
          >
            <Link to="/" className="ns-link ns-link-hidden hover:text-biscay">
              Početna
            </Link>
            <Icon name="chevron-down" size={14} className="-rotate-90" />
            <Link
              to={`/kategorija/${product.categorySlug}`}
              className="ns-link ns-link-hidden hover:text-biscay"
            >
              {product.categoryName}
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

      {related.length > 0 && (
        <ShopSection>
          <ProductRail
            title={`Još iz kategorije ${product.categoryName}`}
            products={related.slice(0, 8)}
            filters={false}
          />
        </ShopSection>
      )}

      {/* Mobilna traka za kupovinu */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-shop-line bg-snow/95 px-5 py-3 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden",
          pastBuyRow ? "translate-y-0" : "translate-y-full",
        )}
        inert={!pastBuyRow}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-shop-ink">
            {product.name}
          </p>
          <p className="text-sm text-shop-body">
            {formatPrice(product.price * quantity)}
          </p>
        </div>
        <ShopButton
          variant="secondary"
          disabled={!available}
          onClick={() => addToCart(item, quantity)}
          className="px-6"
        >
          U korpu
        </ShopButton>
      </div>
    </>
  );
}
