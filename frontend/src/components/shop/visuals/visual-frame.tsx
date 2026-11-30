import type { DeviceKind } from "@/lib/shop-visual";
import { cn } from "@/utils";
import type { ReactNode } from "react";
import { DeviceVisual } from "./device-visual";

export type Tint = "mist" | "ice" | "sky" | "ocean" | "navy";

const tints: Record<Tint, string> = {
  mist: "bg-[radial-gradient(120%_90%_at_50%_100%,#e9eff8_0%,#fafafa_60%)]",
  ice: "bg-[linear-gradient(160deg,#eaf2fc_0%,#d5e4f7_100%)]",
  sky: "bg-[linear-gradient(170deg,#9cc6f2_0%,#dcebfb_70%,#f4f9ff_100%)]",
  ocean: "bg-[linear-gradient(150deg,#1c559d_0%,#123c96_55%,#112860_100%)]",
  navy: "bg-[linear-gradient(160deg,#16337a_0%,#0c1d49_100%)]",
};

type VisualFrameProps = {
  kind: DeviceKind;
  tint?: Tint;
  /** Uvećanje crteža (1 = cijeli uređaj; veće = krupni kadar). */
  zoom?: number;
  /** Tačka oko koje se uvećava, npr. "30% 70%". */
  focus?: string;
  title?: string;
  className?: string;
  /** Klasa za sam crtež (npr. ns-card-media za hover efekat). */
  mediaClassName?: string;
  children?: ReactNode;
};

/**
 * "Fotografija" proizvoda: obojena pozadina + crtež uređaja.
 * Jedno mjesto koje ćemo kasnije zamijeniti pravim slikama.
 */
export function VisualFrame({
  kind,
  tint = "mist",
  zoom = 1,
  focus = "50% 50%",
  title,
  className,
  mediaClassName,
  children,
}: VisualFrameProps) {
  const dark = tint === "ocean" || tint === "navy";

  return (
    <div
      className={cn("relative isolate overflow-hidden", tints[tint], className)}
    >
      {/* fina mreža tačkica u pozadini */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 bg-[length:22px_22px] opacity-60",
          dark
            ? "bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1.5px)]"
            : "bg-[radial-gradient(rgba(17,40,96,0.1)_1px,transparent_1.5px)]",
        )}
      />
      <div
        className={cn(
          "flex h-full w-full items-center justify-center",
          mediaClassName,
        )}
      >
        <div
          className="h-full w-full"
          style={{ transform: `scale(${zoom})`, transformOrigin: focus }}
        >
          <DeviceVisual kind={kind} title={title} className="h-full w-full" />
        </div>
      </div>
      {children}
    </div>
  );
}
