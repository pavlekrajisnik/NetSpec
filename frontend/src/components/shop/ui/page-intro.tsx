import type { ReactNode } from "react";
import { Link } from "react-router";
import { Reveal } from "../motion/reveal";
import { SplitText } from "../motion/split-text";
import { Icon } from "./icon";

type PageIntroProps = {
  title: string;
  /** Kratak tekst ispod naslova, npr. "3 proizvoda". */
  subtitle?: string;
  /** Dugmad desno od naslova. */
  actions?: ReactNode;
};

/** Vrh unutrašnjih stranica (korpa, lista želja, poređenje): putanja + naslov + akcije. */
export function PageIntro({ title, subtitle, actions }: PageIntroProps) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Putanja" className="flex items-center gap-2 text-sm leading-6 tracking-[0.03em] text-shop-body">
        <Link to="/" className="ns-link ns-link-hidden hover:text-biscay">
          Početna
        </Link>
        <Icon name="chevron-down" size={14} className="-rotate-90" />
        <span aria-current="page" className="font-semibold text-biscay">
          {title}
        </span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-col gap-2">
          <SplitText as="h1" text={title} play className="ns-display ns-h2" />
          {subtitle && (
            <Reveal as="p" delay={150} className="ns-body">
              {subtitle}
            </Reveal>
          )}
        </div>
        {actions && (
          <Reveal variant="fade" delay={250} className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-2">
            {actions}
          </Reveal>
        )}
      </div>
    </div>
  );
}
