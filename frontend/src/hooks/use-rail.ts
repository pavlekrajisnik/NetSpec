import { useEffect, useRef, useState } from "react";

type RailState = { page: number; pages: number; canPrev: boolean; canNext: boolean };

const initial: RailState = { page: 0, pages: 1, canPrev: false, canNext: false };

/**
 * Logika vodoravnog slajdera ("šina" sa karticama).
 * Kartice se pomjeraju običnim skrolom pregledača (scroll-snap), pa radi i
 * prevlačenje prstom i tačped; ovaj hook samo prati dokle smo stigli
 * i daje funkcije za strelice.
 */
export function useRail<T extends HTMLElement = HTMLDivElement>() {
  const trackRef = useRef<T>(null);
  const [state, setState] = useState<RailState>(initial);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = track.scrollWidth - track.clientWidth;
      const pages = Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth - 0.05));
      const page = max <= 0 ? 0 : Math.round((track.scrollLeft / max) * (pages - 1));
      const next: RailState = {
        page,
        pages,
        canPrev: track.scrollLeft > 4,
        canNext: track.scrollLeft < max - 4,
      };
      setState((previous) =>
        previous.page === next.page &&
        previous.pages === next.pages &&
        previous.canPrev === next.canPrev &&
        previous.canNext === next.canNext
          ? previous
          : next,
      );
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    track.addEventListener("scroll", schedule, { passive: true });
    // javlja i kad se promijeni širina ekrana ili broj kartica (filter)
    const resize = new ResizeObserver(schedule);
    resize.observe(track);
    const mutation = new MutationObserver(schedule);
    mutation.observe(track, { childList: true });

    return () => {
      track.removeEventListener("scroll", schedule);
      resize.disconnect();
      mutation.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  function step(direction: 1 | -1) {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: "smooth" });
  }

  function reset() {
    trackRef.current?.scrollTo({ left: 0 });
  }

  return { trackRef, ...state, prev: () => step(-1), next: () => step(1), reset };
}
