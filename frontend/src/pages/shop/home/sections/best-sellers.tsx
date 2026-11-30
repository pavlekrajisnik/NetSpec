import { ProductRail } from "@/components/shop/product/product-rail";
import { LinkButton } from "@/components/shop/ui/link-button";
import { ShopSection } from "@/components/shop/ui/section";
import { fetchNewest } from "@/lib/catalog-api";
import type { ShopProductListItem } from "@/types/shop";
import { useEffect, useState } from "react";

/** Traka proizvoda na početnoj; dok nema podataka o prodaji, prikazuju se najnoviji. */
export function BestSellers() {
  const [products, setProducts] = useState<ShopProductListItem[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetchNewest(12)
      .then((loaded) => {
        if (!cancelled) {
          setProducts(loaded);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProducts([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (products.length === 0) {
    return null;
  }

  return (
    <ShopSection id="najprodavanije">
      <ProductRail
        title="Novo u ponudi"
        products={products}
        action={<LinkButton to="/proizvodi">Pogledaj sve</LinkButton>}
      />
    </ShopSection>
  );
}
