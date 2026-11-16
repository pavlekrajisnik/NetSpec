import { cn } from "@/utils";
import type { CSSProperties, ReactNode } from "react";

type MarqueeProps = {
  children: ReactNode;
  /** Trajanje jednog punog kruga u sekundama (veće = sporije). */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
};

/**
 * Traka koja beskonačno klizi. Sadržaj se iscrta dva puta jedan za drugim;
 * kad prvi primjerak izađe iz ekrana, animacija se neprimjetno vrati na početak.
 */
export function Marquee({
  children,
  duration = 30,
  reverse = false,
  pauseOnHover = false,
  className,
}: MarqueeProps) {
  const style = {
    "--marquee-duration": `${duration}s`,
    "--marquee-direction": reverse ? "reverse" : "normal",
  } as CSSProperties;

  return (
    <div className={cn("ns-marquee", className)} data-pause={pauseOnHover} style={style}>
      <div className="ns-marquee-track">{children}</div>
      <div className="ns-marquee-track" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
