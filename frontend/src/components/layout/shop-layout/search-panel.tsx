import { Icon } from "@/components/shop/ui/icon";
import { VisualFrame } from "@/components/shop/visuals/visual-frame";
import { products } from "@/data/shop";
import { formatPrice } from "@/lib/format";
import { type CSSProperties, useState } from "react";
import { Link } from "react-router";

type SearchPanelProps = {
  onClose: () => void;
};

const popular = ["Wi-Fi 7", "PoE svič", "SFP+", "Cat6A", "Firewall"];

/** Pretraga koja se spušta ispod zaglavlja. Za sada pretražuje lokalne (mock) proizvode. */
export function SearchPanel({ onClose }: SearchPanelProps) {
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();
  const results = term
    ? products
        .filter((product) =>
          [product.name, product.brand, ...product.specs].join(" ").toLowerCase().includes(term),
        )
        .slice(0, 5)
    : products.slice(0, 4);

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Zatvori pretragu"
        tabIndex={-1}
        onClick={onClose}
        className="ns-fade absolute inset-0 cursor-default bg-biscay/40 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pretraga proizvoda"
        className="ns-panel relative bg-snow pt-[52px] shadow-[0_40px_60px_-40px_rgba(17,40,96,0.5)] lg:pt-[88px]"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-6 md:px-10 lg:py-10 xl:px-16">
          <label className="flex items-center gap-4 border-b-2 border-biscay pb-3 text-biscay">
            <Icon name="search" size={28} />
            <span className="sr-only">Pretraži proizvode</span>
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Šta tražite? Npr. ruter, svič, SFP…"
              className="ns-display min-w-0 flex-1 border-0 bg-transparent p-0 text-3xl tracking-[0.02em] normal-case placeholder:text-shop-mute focus:ring-0 focus:outline-none lg:text-5xl"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm font-semibold tracking-[0.1em] text-shop-body uppercase">Popularno</span>
            {popular.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setQuery(item)}
                className="rounded-full border border-shop-line px-4 py-1.5 text-sm font-semibold text-biscay transition-colors hover:border-biscay hover:bg-biscay hover:text-snow"
              >
                {item}
              </button>
            ))}
          </div>

          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
            {results.length === 0 && (
              <li className="text-shop-body">Nema rezultata za „{query}”. Pokušajte drugi pojam.</li>
            )}
            {results.map((product, i) => (
              <li key={product.slug} className="ns-rise" style={{ "--i": i } as CSSProperties}>
                <Link
                  to={`/products/${product.slug}`}
                  onClick={onClose}
                  className="group/result flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-shop-card"
                >
                  <VisualFrame
                    kind={product.visual}
                    className="size-[72px] shrink-0 rounded-lg"
                    mediaClassName="p-1 transition-transform duration-700 group-hover/result:scale-110"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-shop-ink">{product.name}</span>
                    <span className="block text-sm text-shop-body">{formatPrice(product.price)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
