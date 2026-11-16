import { type CategoryId, type Product, categoryLabels } from "@/data/shop";
import { useRail } from "@/hooks/use-rail";
import { type ReactNode, useState } from "react";
import { Reveal } from "../motion/reveal";
import { type ChipOption, FilterChips } from "../ui/filter-chips";
import { SectionHeading } from "../ui/section-heading";
import { SliderControls } from "../ui/slider-controls";
import { ProductCard } from "./product-card";

type Filter = CategoryId | "sve";

type ProductRailProps = {
  title: string;
  products: Product[];
  action?: ReactNode;
  /** Prikaži red filtera po kategoriji iznad kartica. */
  filters?: boolean;
};

/**
 * Sekcija sa naslovom, filterima i slajderom kartica proizvoda.
 * Koristi se tri puta: "Najprodavanije", "Često kupljeno zajedno", "Možda vam se dopadne".
 */
export function ProductRail({ title, products, action, filters = true }: ProductRailProps) {
  const [filter, setFilter] = useState<Filter>("sve");
  const { trackRef, page, pages, prev, next, canPrev, canNext, reset } = useRail();

  // filteri se prave iz kategorija koje stvarno postoje među proslijeđenim proizvodima
  const categories = [...new Set(products.map((product) => product.category))];
  const options: ChipOption<Filter>[] = [
    { value: "sve", label: "Sve" },
    ...categories.map((id) => ({ value: id, label: categoryLabels[id] })),
  ];
  const visible = filter === "sve" ? products : products.filter((product) => product.category === filter);

  return (
    <div className="flex flex-col gap-8 lg:gap-12">
      <div className="flex flex-col gap-6">
        <SectionHeading title={title} action={action} />
        {filters && (
          <Reveal delay={150}>
            <FilterChips
              label={`Filter: ${title}`}
              options={options}
              value={filter}
              onChange={(value) => {
                setFilter(value);
                reset();
              }}
            />
          </Reveal>
        )}
      </div>

      <div className="flex flex-col gap-8 lg:gap-10">
        <div
          ref={trackRef}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 xl:-mx-16 xl:scroll-px-16 xl:px-16"
        >
          {visible.map((product, i) => (
            <Reveal
              key={`${filter}-${product.slug}`}
              index={i % 4}
              className="w-full shrink-0 snap-start sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)]"
            >
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>

        <SliderControls
          pages={pages}
          page={page}
          onPrev={prev}
          onNext={next}
          canPrev={canPrev}
          canNext={canNext}
        />
      </div>
    </div>
  );
}
