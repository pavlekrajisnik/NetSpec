import { cn } from "@/utils";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Icon } from "./icon";

type LinkButtonProps = {
  to: string;
  children: ReactNode;
  className?: string;
};

/** Podvučeni link sa strelicom (Figma: Link Button, "See all"). */
export function LinkButton({ to, children, className }: LinkButtonProps) {
  return (
    <Link
      to={to}
      className={cn(
        "ns-link text-base leading-6 font-semibold tracking-[0.024em] text-biscay",
        className,
      )}
    >
      {children}
      <Icon name="arrow-up-right" size={20} className="ns-link-arrow" />
    </Link>
  );
}
