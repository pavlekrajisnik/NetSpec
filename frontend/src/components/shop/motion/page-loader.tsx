import { cn } from "@/utils";
import { type CSSProperties, useEffect, useState } from "react";

type PageLoaderProps = {
  /** Poziva se kad zavjesa krene da se diže – tada stranica počinje svoje animacije. */
  onReveal: () => void;
  /** Poziva se kad je zavjesa skroz nestala – tada se loader uklanja iz stranice. */
  onDone: () => void;
};

const LETTERS = "NETSPEC".split("");

/**
 * Uvodni ekran pri prvom otvaranju prodavnice: natpis izroni, linija se napuni,
 * pa se cijeli ekran podigne kao zavjesa. Redoslijed vode CSS animacije
 * (onAnimationEnd / onTransitionEnd), bez "magičnih" tajmera.
 */
export function PageLoader({ onReveal, onDone }: PageLoaderProps) {
  const [leaving, setLeaving] = useState(false);

  // Osigurač: ako se animacija iz nekog razloga ne završi, ne ostavljamo korisnika zaključanog.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onReveal();
      onDone();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [onReveal, onDone]);

  return (
    <div
      role="status"
      aria-label="Učitavanje prodavnice"
      className={cn(
        "ns-loader fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-biscay",
        leaving && "is-leaving",
      )}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && leaving) onDone();
      }}
    >
      <div
        aria-hidden="true"
        className="ns-display overflow-hidden text-[clamp(72px,14vw,180px)] leading-none tracking-[0.03em] text-snow"
      >
        {LETTERS.map((letter, i) => (
          <span key={i} className="ns-loader-letter" style={{ "--i": i } as CSSProperties}>
            {letter}
          </span>
        ))}
      </div>

      <div className="h-px w-[min(320px,60vw)] overflow-hidden bg-white/20">
        <div
          className="ns-loader-bar h-full bg-aqua"
          onAnimationEnd={() => {
            setLeaving(true);
            onReveal();
          }}
        />
      </div>

      <p className="text-xs font-semibold tracking-[0.3em] text-white/60 uppercase">
        Mrežna i telekomunikaciona oprema
      </p>
    </div>
  );
}
