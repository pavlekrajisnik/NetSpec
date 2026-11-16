import { onScrollFrame } from "@/lib/scroll";
import { type RefObject, useEffect } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Paralaksa: dok skrolaš, element dobija CSS promjenljivu --parallax
 * (broj od -1 do 1: -1 = tek ulazi odozdo, 0 = na sredini ekrana, 1 = izlazi gore).
 * Sam pomak radimo u CSS-u, npr. transform: translateY(calc(var(--parallax) * 40px)).
 * Ne koristimo React state, pa nema ponovnog iscrtavanja pri skrolu.
 */
export function useParallax(ref: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || reduced) return;

    return onScrollFrame((_, viewportHeight) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return; // van ekrana

      const center = rect.top + rect.height / 2;
      const progress = (viewportHeight / 2 - center) / (viewportHeight / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, progress));
      element.style.setProperty("--parallax", clamped.toFixed(4));
    });
  }, [ref, reduced]);
}
