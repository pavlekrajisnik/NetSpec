import { cn } from "@/utils";
import type { ReactNode } from "react";

type ShopSectionProps = {
  children: ReactNode;
  /** id služi za linkove tipa "/#kategorije". */
  id?: string;
  className?: string;
};

/** Jednak okvir svake sekcije (Figma: padding 64 px sa strane, 120 px odozgo). */
export function ShopSection({ children, id, className }: ShopSectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto w-full max-w-[1440px] scroll-mt-10 overflow-x-clip px-5 pt-16 md:px-10 lg:pt-[120px] xl:px-16",
        className,
      )}
    >
      {children}
    </section>
  );
}
