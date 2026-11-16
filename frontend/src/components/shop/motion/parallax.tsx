import { useParallax } from "@/hooks/use-parallax";
import { type CSSProperties, type ReactNode, useRef } from "react";

type ParallaxProps = {
  children: ReactNode;
  /** Najveći pomak u pikselima (pozitivno = sporije od stranice). */
  distance?: number;
  className?: string;
};

/** Sloj koji se pri skrolu kreće malo sporije od ostatka stranice → osjećaj dubine. */
export function Parallax({ children, distance = 40, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref);

  return (
    <div
      ref={ref}
      className={className}
      style={
        {
          transform: `translate3d(0, calc(var(--parallax, 0) * ${-distance}px), 0)`,
          willChange: "transform",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
