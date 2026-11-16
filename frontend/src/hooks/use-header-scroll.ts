import { onScrollFrame } from "@/lib/scroll";
import { useEffect, useRef, useState } from "react";

type HeaderScroll = {
  /** Stranica je odskrolana od vrha → zaglavlje dobija bijelu pozadinu. */
  scrolled: boolean;
  /** Korisnik skrola nadolje → zaglavlje se sklanja; nagore → vraća se. */
  hidden: boolean;
};

export function useHeaderScroll(): HeaderScroll {
  const [state, setState] = useState<HeaderScroll>({ scrolled: false, hidden: false });
  const lastY = useRef(0);

  useEffect(() => {
    return onScrollFrame((y) => {
      const delta = y - lastY.current;
      lastY.current = y;

      setState((previous) => {
        const scrolled = y > 24;
        let hidden = previous.hidden;
        if (y < 320) hidden = false;
        else if (delta > 6) hidden = true;
        else if (delta < -6) hidden = false;

        // Ako se ništa nije promijenilo vraćamo isti objekat → React ne iscrtava ponovo
        if (scrolled === previous.scrolled && hidden === previous.hidden) return previous;
        return { scrolled, hidden };
      });
    });
  }, []);

  return state;
}
