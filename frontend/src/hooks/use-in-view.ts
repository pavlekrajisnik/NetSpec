import { type RefObject, useEffect, useState } from "react";

type InViewOptions = {
  /** Kad jednom uđe u ekran, ostaje "viđen" (podrazumijevano). */
  once?: boolean;
  /** Koliki dio elementa mora biti vidljiv (0–1). */
  threshold?: number;
  rootMargin?: string;
};

/**
 * Javlja da li je element ušao u vidljivi dio ekrana.
 * Koristi IntersectionObserver – pregledač sam prati element, bez scroll događaja.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { once = true, threshold = 0.15, rootMargin = "0px 0px -8% 0px" }: InViewOptions = {},
) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, threshold, rootMargin]);

  return inView;
}
