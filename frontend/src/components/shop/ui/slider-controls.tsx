import { cn } from "@/utils";
import { Magnetic } from "../motion/magnetic";
import { RoundButton } from "./round-button";

type SliderControlsProps = {
  /** Koliko "stranica" ima slajder i koja je trenutno prikazana. */
  pages: number;
  page: number;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  className?: string;
};

/** Donji red slajdera (Figma: Slider): brojač lijevo, dvije strelice desno. */
export function SliderControls({
  pages,
  page,
  onPrev,
  onNext,
  canPrev,
  canNext,
  className,
}: SliderControlsProps) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: pages }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              i === page ? "w-8 bg-biscay-800" : "w-2.5 bg-shop-line",
            )}
          />
        ))}
      </div>

      <div className="flex gap-3">
        <Magnetic>
          <RoundButton
            icon="arrow-left"
            label="Prethodno"
            onClick={onPrev}
            disabled={!canPrev}
            direction={[-1, 0]}
          />
        </Magnetic>
        <Magnetic>
          <RoundButton
            icon="arrow-right"
            label="Sljedeće"
            onClick={onNext}
            disabled={!canNext}
            direction={[1, 0]}
            tone="accent"
          />
        </Magnetic>
      </div>
    </div>
  );
}
