import { cn } from "@/utils";
import type { CSSProperties } from "react";
import { Icon, type IconName } from "./icon";

type RoundButtonProps = {
  icon: IconName;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Veličina u pikselima (Figma: 56 za strelice, 52 za "otvori", 40 za sačuvaj/pregled). */
  size?: number;
  iconSize?: number;
  /** Smjer u kojem ikonica "izleti" na hover: [x, y], npr. [1, 0] = udesno. */
  direction?: [number, number];
  tone?: "outline" | "accent" | "solid" | "glass";
  className?: string;
};

const tones = {
  outline: "border border-shop-mute text-biscay",
  accent: "border border-biscay-800 text-biscay-800 [--round-fill:var(--ns-blue-800)]",
  solid: "bg-biscay-900 text-snow [--round-fill:var(--ns-aqua)] [--round-hover-color:var(--ns-navy)]",
  glass:
    "border border-shop-line bg-white/70 text-biscay backdrop-blur-sm [--round-fill:var(--ns-navy)]",
};

/** Okruglo dugme sa ikonicom – strelice slajdera, "otvori kategoriju", korpa na kartici… */
export function RoundButton({
  icon,
  label,
  onClick,
  disabled,
  size = 56,
  iconSize = 24,
  direction = [0, 0],
  tone = "outline",
  className,
}: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn("ns-round shrink-0", tones[tone], className)}
      style={{ width: size, height: size, "--dx": direction[0], "--dy": direction[1] } as CSSProperties}
    >
      <Icon name={icon} size={iconSize} className="ns-round-icon" />
    </button>
  );
}
