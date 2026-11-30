import { Reveal } from "@/components/shop/motion/reveal";
import { ProductThumb } from "@/components/shop/product/product-thumb";
import { AccordionItem } from "@/components/shop/ui/accordion";
import { formatSpecValue, groupSpecs } from "@/lib/spec";
import type { ShopProductDetail } from "@/types/shop";

type ProductInfoProps = {
  product: ShopProductDetail;
};

/** Harmonika ispod galerije: opis, tehničke specifikacije, dostava. */
export function ProductInfo({ product }: ProductInfoProps) {
  const groups = groupSpecs(product.specValues);

  return (
    <Reveal className="mt-12 rounded-xl bg-shop-card lg:mt-20">
      <AccordionItem title="Opis proizvoda" defaultOpen>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            {product.shortDescription !== null && (
              <p className="ns-body">{product.shortDescription}</p>
            )}
            {product.description !== null ? (
              <p className="ns-body whitespace-pre-line">
                {product.description}
              </p>
            ) : (
              <p className="ns-body">
                Detaljan opis za ovaj proizvod još nije unesen.
              </p>
            )}
          </div>

          <ProductThumb
            imagePath={product.imagePaths[0] ?? null}
            categoryIcon={product.categoryIcon}
            name={product.name}
            tint="ice"
            className="aspect-[3/2] rounded-xl lg:aspect-auto lg:min-h-[420px]"
            mediaClassName="p-8"
          />
        </div>
      </AccordionItem>

      <AccordionItem title="Tehničke specifikacije">
        <h4 className="mb-3 text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
          {product.categoryName} · {product.manufacturerName}
        </h4>

        {groups.length === 0 ? (
          <p className="ns-body">
            Specifikacije za ovaj proizvod još nisu unesene.
          </p>
        ) : (
          groups.map(([groupName, values]) => (
            <section key={groupName} className="mb-6 last:mb-0">
              <h5 className="mb-1 text-sm font-semibold text-shop-ink">
                {groupName}
              </h5>
              <dl className="grid gap-x-16 lg:grid-cols-2">
                {values.map((value) => (
                  <div
                    key={value.definitionId}
                    className="flex justify-between gap-6 border-b border-shop-line py-3 text-[15px] tracking-[0.02em]"
                  >
                    <dt className="text-shop-body">{value.name}</dt>
                    <dd className="text-right font-semibold text-shop-ink">
                      {formatSpecValue(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))
        )}
      </AccordionItem>

      <AccordionItem title="Dostava i povrat">
        <p className="ns-body max-w-[820px]">
          Narudžbe primljene radnim danom do 14 h šaljemo isti dan. Dostava je
          besplatna za narudžbe iznad 100 €, a za ostale se obračunava prema
          cjenovniku kurirske službe. Ako oprema ne odgovara, možete je vratiti
          u roku od 14 dana u originalnom pakovanju.
        </p>
      </AccordionItem>
    </Reveal>
  );
}
