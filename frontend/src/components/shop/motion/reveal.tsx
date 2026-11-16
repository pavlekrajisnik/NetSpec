import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/utils";
import { type CSSProperties, type ElementType, type ReactNode, useRef } from "react";

export type RevealVariant = "up" | "fade" | "scale" | "left" | "right" | "blur" | "clip";

type RevealProps = {
  children: ReactNode;
  /** HTML oznaka koja se iscrtava (podrazumijevano div). */
  as?: "div" | "section" | "article" | "header" | "li" | "ul" | "span" | "p" | "figure";
  variant?: RevealVariant;
  /** Kašnjenje u milisekundama. */
  delay?: number;
  /** Redni broj u grupi – svaki sljedeći kasni još 90 ms (efekat "jedan po jedan"). */
  index?: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

/**
 * Omotač koji sadržaj prikaže tek kad doskrolaš do njega.
 * Sama animacija je u CSS-u ([data-reveal] u shop.css); ovdje samo
 * dodamo klasu "is-in" kada element uđe u ekran.
 */
export function Reveal({
  children,
  as = "div",
  variant = "up",
  delay = 0,
  index = 0,
  className,
  style,
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const Tag = as as ElementType;

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal={variant}
      className={cn(inView && "is-in", className)}
      style={{ "--reveal-delay": `${delay}ms`, "--i": index, ...style } as CSSProperties}
    >
      {variant === "clip" ? <div className="ns-clip">{children}</div> : children}
    </Tag>
  );
}
