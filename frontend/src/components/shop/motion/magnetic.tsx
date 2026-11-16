import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/utils";
import { type PointerEvent, type ReactNode, useRef } from "react";

type MagneticProps = {
  children: ReactNode;
  /** Koliko jako dugme "vuče" ka kursoru (0–1). */
  strength?: number;
  className?: string;
};

/**
 * "Magnetno" dugme: kad mu se miš približi, dugme se malo pomjeri ka kursoru.
 * Radi samo sa mišem (ne na dodir) i isključeno je uz "smanji kretanje".
 */
export function Magnetic({ children, strength = 0.3, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  function handleMove(event: PointerEvent<HTMLSpanElement>) {
    const element = ref.current;
    if (!element || reduced || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * strength;
    const y = (event.clientY - rect.top - rect.height / 2) * strength;
    element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <span
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "inline-block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
        className,
      )}
    >
      {children}
    </span>
  );
}
