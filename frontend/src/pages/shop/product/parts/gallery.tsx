import { Reveal } from "@/components/shop/motion/reveal";
import { type Tint, VisualFrame } from "@/components/shop/visuals/visual-frame";
import type { Product } from "@/data/shop";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/utils";
import { type PointerEvent, useRef } from "react";

type Shot = { tint: Tint; zoom: number; focus: string; label: string; className: string };

// Pet kadrova istog uređaja (Figma: Gallery) – kad stignu fotografije, ovdje idu njihove putanje.
const shots: Shot[] = [
  { tint: "sky", zoom: 1, focus: "50% 50%", label: "prednja strana", className: "aspect-[646/560] col-span-2" },
  { tint: "ice", zoom: 1.9, focus: "18% 78%", label: "detalj – LED diode", className: "aspect-[313/286]" },
  { tint: "mist", zoom: 1.9, focus: "85% 20%", label: "detalj – antene", className: "aspect-[313/286]" },
  { tint: "ocean", zoom: 1.15, focus: "50% 60%", label: "u radnom okruženju", className: "aspect-[646/438] col-span-2" },
  { tint: "navy", zoom: 1.5, focus: "80% 80%", label: "detalj – portovi", className: "aspect-[646/438] col-span-2 max-lg:hidden" },
];

type GalleryProps = {
  product: Product;
};

export function Gallery({ product }: GalleryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5">
      {shots.map((shot, i) => (
        <Reveal key={shot.label} variant="clip" index={i < 3 ? i : 0} className={shot.className}>
          <ZoomTile shot={shot} product={product} priority={i === 0} />
        </Reveal>
      ))}
    </div>
  );
}

type ZoomTileProps = {
  shot: Shot;
  product: Product;
  priority: boolean;
};

/** Pločica galerije: prelaskom miša slika se uveća oko tačke na kojoj je kursor ("lupa"). */
function ZoomTile({ shot, product, priority }: ZoomTileProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element || reduced || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    element.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
    element.style.transform = "scale(1.45)";
  }

  function handleLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <div
      className="h-full cursor-zoom-in overflow-hidden rounded-xl"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={ref} className="h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform">
        <VisualFrame
          kind={product.visual}
          tint={shot.tint}
          zoom={shot.zoom}
          focus={shot.focus}
          title={`${product.name} – ${shot.label}`}
          className="h-full"
          mediaClassName={cn(priority ? "p-6 lg:p-12" : "p-4 lg:p-8")}
        />
      </div>
    </div>
  );
}
