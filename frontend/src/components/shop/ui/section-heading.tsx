import { cn } from "@/utils";
import type { ReactNode } from "react";
import { Reveal } from "../motion/reveal";
import { SplitText } from "../motion/split-text";

type SectionHeadingProps = {
  title: string;
  /** Tekst ispod naslova (koristi se kod centriranih naslova). */
  subtitle?: string;
  /** Sadržaj desno od naslova, npr. link "Pogledaj sve". */
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

/** Naslov sekcije (Figma: Title) – veliki natpis + opcioni link ili podnaslov. */
export function SectionHeading({ title, subtitle, action, align = "left", className }: SectionHeadingProps) {
  if (align === "center") {
    return (
      <div className={cn("mx-auto flex max-w-[646px] flex-col items-center gap-4 text-center", className)}>
        <SplitText text={title} className="ns-display ns-h2" />
        {subtitle && (
          <Reveal as="p" delay={150} className="ns-body">
            {subtitle}
          </Reveal>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <SplitText text={title} className="ns-display ns-h2" />
      {action && (
        <Reveal variant="fade" delay={250} className="pb-2.5">
          {action}
        </Reveal>
      )}
    </div>
  );
}
