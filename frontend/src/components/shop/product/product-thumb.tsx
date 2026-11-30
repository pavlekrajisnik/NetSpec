import { deviceKindFor } from "@/lib/shop-visual";
import { cn } from "@/utils";
import type { ReactNode } from "react";
import { VisualFrame, type Tint } from "../visuals/visual-frame";

type ProductThumbProps = {
  /** Putanja do slike iz baze; ako je nema, crta se uređaj. */
  imagePath: string | null;
  categoryIcon: string | null;
  name: string;
  tint?: Tint;
  className?: string;
  mediaClassName?: string;
  children?: ReactNode;
};

/** Slika proizvoda, a dok je nema – crtež uređaja prema kategoriji. */
export function ProductThumb({
  imagePath,
  categoryIcon,
  name,
  tint,
  className,
  mediaClassName,
  children,
}: ProductThumbProps) {
  if (imagePath !== null) {
    return (
      <div
        className={cn("relative isolate overflow-hidden bg-white", className)}
      >
        <img
          src={imagePath}
          alt={name}
          className={cn("size-full object-contain", mediaClassName)}
        />
        {children}
      </div>
    );
  }

  return (
    <VisualFrame
      kind={deviceKindFor(categoryIcon)}
      tint={tint}
      title={name}
      className={className}
      mediaClassName={mediaClassName}
    >
      {children}
    </VisualFrame>
  );
}
