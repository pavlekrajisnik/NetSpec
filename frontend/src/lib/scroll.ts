// Jedan zajednički "osluškivač" skrola za cijelu prodavnicu.
// Umjesto da svaka komponenta kači svoj scroll događaj, sve se prijave ovdje,
// a mi ih pozovemo najviše jednom po iscrtanom kadru (requestAnimationFrame).
// Tako skrol ostaje gladak i kad na stranici ima puno animacija.

export type ScrollListener = (scrollY: number, viewportHeight: number) => void;

const listeners = new Set<ScrollListener>();
let frame = 0;

function flush() {
  frame = 0;
  const y = window.scrollY;
  const vh = window.innerHeight;
  listeners.forEach((listener) => listener(y, vh));
}

function schedule() {
  if (frame === 0) frame = requestAnimationFrame(flush);
}

export function onScrollFrame(listener: ScrollListener) {
  if (listeners.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  listeners.add(listener);
  schedule(); // prvo mjerenje odmah u sljedećem kadru

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}
