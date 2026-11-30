import { Reveal } from "@/components/shop/motion/reveal";
import { ShopSection } from "@/components/shop/ui/section";
import { SectionHeading } from "@/components/shop/ui/section-heading";
import { SliderControls } from "@/components/shop/ui/slider-controls";
import { Stars } from "@/components/shop/ui/stars";
import { type Tint, VisualFrame } from "@/components/shop/visuals/visual-frame";
import { testimonials } from "@/data/site";
import { useRail } from "@/hooks/use-rail";
import { cn } from "@/utils";

const tints: Tint[] = ["ice", "ocean", "sky", "navy"];

/** Utisci kupaca (Figma: Testimonials) – kartice kod kojih je slika naizmjenično gore pa dolje. */
export function Testimonials() {
  const { trackRef, page, pages, prev, next, canPrev, canNext } =
    useRail<HTMLUListElement>();

  return (
    <ShopSection id="utisci" className="flex flex-col gap-8 lg:gap-12">
      <SectionHeading
        align="center"
        title="Šta kažu naši kupci"
        subtitle="Administratori, inženjeri i vlasnici firmi koji su mrežu složili sa NetSpec opremom."
      />

      <div className="flex flex-col gap-8 lg:gap-10">
        <ul
          ref={trackRef}
          className="-mx-5 no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10 xl:-mx-16 xl:scroll-px-16 xl:px-16"
        >
          {testimonials.map((item, i) => {
            const imageFirst = i % 2 === 0;
            return (
              <Reveal
                as="li"
                key={item.name}
                index={i % 3}
                className="w-full shrink-0 snap-start sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]"
              >
                <figure className="group/t flex h-full flex-col gap-6 rounded-xl bg-shop-card p-4 lg:min-h-[630px]">
                  <div
                    className={cn(
                      "overflow-hidden rounded-lg",
                      imageFirst ? "order-1" : "order-2 mt-auto",
                    )}
                  >
                    <VisualFrame
                      kind={item.visual}
                      tint={tints[i % tints.length]}
                      className="aspect-[392/400] w-full max-lg:aspect-[4/3]"
                      mediaClassName="p-8 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/t:scale-110"
                    />
                  </div>
                  <div
                    className={cn(
                      "flex flex-col gap-4 px-2",
                      imageFirst ? "order-2 pb-2" : "order-1 pt-2",
                    )}
                  >
                    <Stars value={5} />
                    <blockquote className="text-lg leading-[1.6] tracking-[0.03em] text-shop-ink">
                      „{item.quote}”
                    </blockquote>
                    <figcaption className="text-base tracking-[0.03em]">
                      <span className="font-semibold text-biscay">
                        {item.name}
                      </span>
                      <span className="text-shop-body"> · {item.role}</span>
                    </figcaption>
                  </div>
                </figure>
              </Reveal>
            );
          })}
        </ul>

        <SliderControls
          pages={pages}
          page={page}
          onPrev={prev}
          onNext={next}
          canPrev={canPrev}
          canNext={canNext}
        />
      </div>
    </ShopSection>
  );
}
