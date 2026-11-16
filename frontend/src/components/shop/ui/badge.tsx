import { cn } from "@/utils";
import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
};

/** Mala "pilula" (Figma: Badge) – npr. "Novo", "Wi-Fi 7", "Na stanju". */
export function ShopBadge({ children, icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-shop-line bg-snow/50 px-4 py-1.5 text-xs leading-[17px] font-semibold tracking-[0.15em] text-biscay uppercase backdrop-blur-sm",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
