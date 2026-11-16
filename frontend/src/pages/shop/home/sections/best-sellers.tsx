import { ProductRail } from "@/components/shop/product/product-rail";
import { LinkButton } from "@/components/shop/ui/link-button";
import { ShopSection } from "@/components/shop/ui/section";
import { products } from "@/data/shop";

export function BestSellers() {
  return (
    <ShopSection id="najprodavanije">
      <ProductRail
        title="Najprodavanije"
        products={products}
        action={<LinkButton to="/#kategorije">Pogledaj sve</LinkButton>}
      />
    </ShopSection>
  );
}
