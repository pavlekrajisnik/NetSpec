import { Icon } from "./icon";

type QuantityProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

/** Birač količine (Figma: Quantity, 167×48): minus · broj · plus. */
export function Quantity({ value, onChange, min = 1, max = 99 }: QuantityProps) {
  const buttonClass =
    "grid size-12 place-items-center rounded-full text-biscay transition-[background-color,transform] duration-300 hover:bg-biscay/8 active:scale-90 disabled:pointer-events-none disabled:opacity-30";

  return (
    <div className="flex h-12 w-[167px] shrink-0 items-center justify-between rounded-full border border-shop-mute px-1.5" role="group" aria-label="Količina">
      <button type="button" aria-label="Smanji količinu" disabled={value <= min} onClick={() => onChange(value - 1)} className={buttonClass}>
        <Icon name="minus" />
      </button>
      {/* key={value}: novi broj "uskoči" odozdo */}
      <span className="overflow-hidden text-lg font-semibold tabular-nums text-shop-ink" aria-live="polite">
        <span key={value} className="ns-tick">
          {value}
        </span>
      </span>
      <button type="button" aria-label="Povećaj količinu" disabled={value >= max} onClick={() => onChange(value + 1)} className={buttonClass}>
        <Icon name="plus" />
      </button>
    </div>
  );
}
