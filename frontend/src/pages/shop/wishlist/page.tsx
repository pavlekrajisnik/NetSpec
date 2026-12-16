import { PageMeta } from "@/components/shared/page-meta";
import { Reveal } from "@/components/shop/motion/reveal";
import { CatalogCard } from "@/components/shop/product/catalog-card";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopButton } from "@/components/shop/ui/button";
import { EmptyState } from "@/components/shop/ui/empty-state";
import { PageIntro } from "@/components/shop/ui/page-intro";
import { ShopSection } from "@/components/shop/ui/section";
import { useProductsBySlugs } from "@/hooks/use-catalog";

function countLabel(count: number) {
  if (count === 1) return "1 sačuvan proizvod";
  return `${count} sačuvanih proizvoda`;
}

/** Lista želja: /wishlist */
export default function WishlistPage() {
  const { wishlist, toggleWish, addToCart, notify } = useShopUi();

  // U skladištu čuvamo samo slugove; prave proizvode dovlačimo iz baze
  const { products: items, isLoading } = useProductsBySlugs(wishlist);
  const available = items.filter((product) => product.status === "ACTIVE");

  /** Korpi, željama i poređenju treba samo ovoliko podataka. */
  const asItem = (product: (typeof items)[number]) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    status: product.status,
    category: product.categorySlug,
    categoryName: product.categoryName,
  });

  async function addAllToCart() {
    // Bez pojedinačnih poruka; na kraju jedna zbirna
    const results = await Promise.all(
      available.map((product) =>
        addToCart(asItem(product), 1, { silent: true }),
      ),
    );
    const added = results.filter(Boolean).length;
    if (added === 0) return;

    notify("Dodano u korpu", `${added} × proizvod iz liste želja`, {
      to: "/cart",
      toLabel: "Pogledaj korpu",
    });
  }

  return (
    <ShopSection className="flex flex-col gap-8 !pt-6 lg:gap-12">
      <PageMeta
        title="Lista želja – NetSpec"
        description="Proizvodi koje ste sačuvali za kasnije."
      />
      <PageIntro
        title="Lista želja"
        subtitle={items.length > 0 ? countLabel(items.length) : undefined}
        actions={
          items.length > 0 && (
            <>
              <button
                type="button"
                onClick={() =>
                  items.forEach((product) => toggleWish(asItem(product)))
                }
                className="ns-link ns-link-hidden text-base font-semibold text-biscay"
              >
                Isprazni listu
              </button>
              <ShopButton
                variant="secondary"
                disabled={available.length === 0}
                onClick={addAllToCart}
              >
                Sve u korpu
              </ShopButton>
            </>
          )
        }
      />

      {isLoading ? (
        <p className="text-sm text-shop-mute">Učitavanje…</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon="heart"
          title="Lista želja je prazna"
          text="Kliknite na srce na kartici proizvoda i sačuvajte ga ovdje za kasnije."
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product, i) => (
            <Reveal as="li" key={product.slug} index={i % 4}>
              <CatalogCard product={product} />
            </Reveal>
          ))}
        </ul>
      )}
    </ShopSection>
  );
}
