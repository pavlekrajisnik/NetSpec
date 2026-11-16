import { cn } from "@/utils";
import { useEffect, useRef, useState } from "react";

export type ChipOption<T extends string> = { value: T; label: string };

type FilterChipsProps<T extends string> = {
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
};

type Rect = { left: number; width: number };

/**
 * Red filter-dugmadi (Figma: Filters). Plava pozadina aktivnog dugmeta nije
 * dio samog dugmeta nego poseban element koji "klizi" do izabranog.
 */
export function FilterChips<T extends string>({ options, value, onChange, label }: FilterChipsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<Rect | null>(null);

  // Izmjeri gdje se nalazi aktivno dugme. ResizeObserver javlja odmah pri prvom
  // prikazu i svaki put kad se promijeni širina (npr. rotacija telefona).
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const active = list.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active) setRect({ left: active.offsetLeft, width: active.offsetWidth });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <div ref={listRef} role="group" aria-label={label} className="relative flex w-max gap-3">
        {rect && (
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 rounded-full bg-ocean transition-[transform,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: rect.width, transform: `translate3d(${rect.left}px, 0, 0)` }}
          />
        )}

        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={(event) => {
                const target = event.currentTarget;
                setRect({ left: target.offsetLeft, width: target.offsetWidth });
                onChange(option.value);
              }}
              className={cn(
                "relative rounded-full border px-6 py-[9px] text-base leading-[22px] font-semibold whitespace-nowrap transition-colors duration-300",
                active
                  ? "border-ocean text-white"
                  : "border-shop-dim text-shop-dim hover:border-ocean hover:text-ocean",
                // dok mjerenje ne stigne, aktivno dugme samo nosi boju
                active && !rect && "bg-ocean",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
