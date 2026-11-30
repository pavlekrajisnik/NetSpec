import { Reveal } from "@/components/shop/motion/reveal";
import { type Tint, VisualFrame } from "@/components/shop/visuals/visual-frame";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { deviceKindFor } from "@/lib/shop-visual";
import type { ShopProductDetail } from "@/types/shop";
import { cn } from "@/utils";
import { type PointerEvent, useRef, useState } from "react";

type Shot = {
  tint: Tint;
  zoom: number;
  focus: string;
  label: string;
  className: string;
};

// Kadrovi crteža; koriste se dok proizvod nema nijednu fotografiju.
const shots: Shot[] = [
  {
    tint: "sky",
    zoom: 1,
    focus: "50% 50%",
    label: "prednja strana",
    className: "aspect-[646/560] col-span-2",
  },
  {
    tint: "ice",
    zoom: 1.9,
    focus: "18% 78%",
    label: "detalj – prednja ploča",
    className: "aspect-[313/286]",
  },
  {
    tint: "mist",
    zoom: 1.9,
    focus: "85% 20%",
    label: "detalj – gornja strana",
    className: "aspect-[313/286]",
  },
  {
    tint: "ocean",
    zoom: 1.15,
    focus: "50% 60%",
    label: "u radnom okruženju",
    className: "aspect-[646/438] col-span-2",
  },
  {
    tint: "navy",
    zoom: 1.5,
    focus: "80% 80%",
    label: "detalj – portovi",
    className: "aspect-[646/438] col-span-2 max-lg:hidden",
  },
];

type GalleryProps = {
  product: ShopProductDetail;
};

export function Gallery({ product }: GalleryProps) {
  const [active, setActive] = useState(0);

  // Ima fotografija → velika slika i sličice ispod
  if (product.imagePaths.length > 0) {
    const main =
      product.imagePaths[Math.min(active, product.imagePaths.length - 1)];

    return (
      <div className="flex flex-col gap-3 lg:gap-5">
        <Reveal
          variant="clip"
          className="aspect-[646/560] overflow-hidden rounded-xl bg-white"
        >
          <img
            src={main}
            alt={product.name}
            className="size-full object-contain p-6 lg:p-12"
          />
        </Reveal>

        {product.imagePaths.length > 1 && (
          <ul className="grid grid-cols-4 gap-3 lg:gap-5">
            {product.imagePaths.map((path, i) => (
              <li key={path}>
                <button
                  type="button"
                  aria-label={`Slika ${i + 1}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={cn(
                    "aspect-square w-full overflow-hidden rounded-xl border bg-white transition-colors",
                    i === active
                      ? "border-biscay"
                      : "border-shop-line hover:border-biscay",
                  )}
                >
                  <img
                    src={path}
                    alt=""
                    className="size-full object-contain p-2"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // Nema fotografija → mozaik kadrova crteža
  return (
    <div className="grid grid-cols-2 gap-3 lg:gap-5">
      {shots.map((shot, i) => (
        <Reveal
          key={shot.label}
          variant="clip"
          index={i < 3 ? i : 0}
          className={shot.className}
        >
          <ZoomTile shot={shot} product={product} priority={i === 0} />
        </Reveal>
      ))}
    </div>
  );
}

type ZoomTileProps = {
  shot: Shot;
  product: ShopProductDetail;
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
      <div
        ref={ref}
        className="h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
      >
        <VisualFrame
          kind={deviceKindFor(product.categoryIcon)}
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
