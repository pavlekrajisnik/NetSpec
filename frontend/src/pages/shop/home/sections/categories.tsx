import { Reveal } from "@/components/shop/motion/reveal";
import { Icon } from "@/components/shop/ui/icon";
import { ShopSection } from "@/components/shop/ui/section";
import { SectionHeading } from "@/components/shop/ui/section-heading";
import { type Tint, VisualFrame } from "@/components/shop/visuals/visual-frame";
import { categoryTiles } from "@/data/site";
import { cn } from "@/utils";
import { Link } from "react-router";

const tileTints: Tint[] = ["ocean", "navy", "navy", "ocean", "navy"];

/** Mozaik kategorija (Figma: Categories) – 2 velike pločice gore, 4 male dolje. */
export function Categories() {
  return (
    <ShopSection id="kategorije" className="flex flex-col gap-8 lg:gap-12">
      <SectionHeading
        align="center"
        title="Kupujte po kategoriji"
        subtitle="Od prvog patch kabla do kompletnog reka – sve što mreži treba, uredno složeno na jednom mjestu."
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-6">
        {categoryTiles.map((tile, i) => {
          const large = i < 2;
          return (
            <Reveal
              as="li"
              key={tile.slug}
              variant="clip"
              index={large ? i : i - 2}
              className={cn("h-[180px] lg:h-[320px]", large && "lg:col-span-2")}
            >
              <Link
                to={`/kategorija/${tile.slug}`}
                className="ns-tile relative block h-full overflow-hidden rounded-xl text-snow"
              >
                <VisualFrame
                  kind={tile.visual}
                  tint={tileTints[i]}
                  className="h-full"
                  mediaClassName={cn(
                    "ns-tile-media",
                    large
                      ? "p-4 lg:py-6 lg:pl-[38%]"
                      : "p-2 pb-12 lg:p-6 lg:pb-16",
                  )}
                />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,29,73,0)_45%,rgba(12,29,73,0.75)_100%)]" />
                <span className="ns-tile-label absolute bottom-3 left-3 flex flex-col lg:bottom-6 lg:left-6">
                  <span className="ns-display text-[28px] leading-none tracking-[0.02em] text-snow lg:text-[44px]">
                    {tile.title}
                  </span>
                  <span className="mt-1 text-[13px] tracking-[0.03em] text-white/80 max-lg:hidden lg:text-base">
                    {tile.text}
                  </span>
                </span>
                <span className="ns-tile-arrow absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-snow text-biscay lg:top-6 lg:right-6 lg:size-[52px]">
                  <Icon name="arrow-up-right" size={20} />
                </span>
              </Link>
            </Reveal>
          );
        })}

        {/* Posljednja pločica: "Svi proizvodi" – puna plava sa ukrasnim crtežom */}
        <Reveal
          as="li"
          variant="clip"
          index={3}
          className="h-[180px] lg:h-[320px]"
        >
          <Link
            to="/proizvodi"
            className="ns-tile group/all relative flex h-full flex-col justify-between overflow-hidden rounded-xl bg-biscay-800 p-3 text-snow lg:p-6"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 300 300"
              fill="none"
              className="ns-tile-media absolute -right-[22%] -bottom-[28%] w-[105%] text-white/25"
            >
              <g
                className="ns-spin-slow"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="150" cy="150" r="140" strokeDasharray="4 10" />
                <circle cx="150" cy="150" r="104" />
                <circle cx="150" cy="150" r="66" strokeDasharray="2 8" />
                <path
                  d="M150 10v280M10 150h280M51 51l198 198M249 51 51 249"
                  strokeOpacity=".5"
                />
                {[
                  [150, 10],
                  [290, 150],
                  [150, 290],
                  [10, 150],
                  [224, 76],
                  [76, 224],
                ].map(([cx, cy]) => (
                  <circle
                    key={`${cx}-${cy}`}
                    cx={cx}
                    cy={cy}
                    r="6"
                    fill="#00fff0"
                    stroke="none"
                  />
                ))}
              </g>
            </svg>
            <span className="ns-display relative text-[28px] leading-none tracking-[0.02em] text-snow lg:text-[44px]">
              Svi proizvodi
            </span>
            <span className="relative grid size-9 place-items-center self-end rounded-full bg-snow text-biscay transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/all:rotate-45 lg:size-[52px]">
              <Icon name="arrow-up-right" size={22} />
            </span>
          </Link>
        </Reveal>
      </ul>
    </ShopSection>
  );
}
