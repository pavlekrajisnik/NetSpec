import { usePersistentState } from "@/hooks/use-persistent-state";
import { cn } from "@/utils";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import {
  COMPARE_LIMIT,
  type CartLine,
  type CompareLine,
  type NotifyOptions,
  type ShopItem,
  type ShopUi,
  ShopUiContext,
} from "./shop-ui-context";
import { Icon } from "./ui/icon";

type Toast = { id: number; title: string; text?: string } & NotifyOptions;

type ShopUiProviderProps = {
  ready: boolean;
  children: ReactNode;
};

// ---------- Čitanje iz localStorage: propuštamo samo ono što je sigurno ispravno ----------

/**
 * Lista slugova: zadržavamo samo tekst, bez duplikata.
 * Ne provjeravamo postoji li proizvod – katalog je sada u bazi, a čitanje iz
 * localStorage mora biti trenutno. Stranice same jave ako proizvoda više nema.
 */
function sanitizeSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const slugs = raw.filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );
  return [...new Set(slugs)];
}

function sanitizeCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const lines: CartLine[] = [];
  for (const item of raw) {
    const slug = (item as CartLine | null)?.slug;
    const quantity = Math.floor(Number((item as CartLine | null)?.quantity));
    const valid = typeof slug === "string" && slug.length > 0;
    if (valid && quantity >= 1 && !lines.some((line) => line.slug === slug)) {
      lines.push({ slug, quantity: Math.min(quantity, 99) });
    }
  }
  return lines;
}

/** Poređenje: svi moraju biti iz kategorije prvog proizvoda. */
function sanitizeCompare(raw: unknown): CompareLine[] {
  if (!Array.isArray(raw)) return [];

  const lines: CompareLine[] = [];

  for (const item of raw) {
    const slug = (item as CompareLine | null)?.slug;
    const category = (item as CompareLine | null)?.category;

    const valid =
      typeof slug === "string" &&
      slug.length > 0 &&
      typeof category === "string";

    if (valid && !lines.some((line) => line.slug === slug)) {
      lines.push({ slug, category });
    }
  }

  const first = lines[0]?.category;
  return lines
    .filter((line) => line.category === first)
    .slice(0, COMPARE_LIMIT);
}

export function ShopUiProvider({ ready, children }: ShopUiProviderProps) {
  const [cart, setCart] = usePersistentState("netspec_cart", sanitizeCart);
  const [wishlist, setWishlist] = usePersistentState(
    "netspec_wishlist",
    sanitizeSlugs,
  );
  const [compareLines, setCompareLines] = usePersistentState(
    "netspec_compare",
    sanitizeCompare,
  );

  // Komponente rade sa slugovima; kategorija je potrebna samo ovdje
  const compare = compareLines.map((line) => line.slug);
  const [toast, setToast] = useState<Toast | null>(null);

  function notify(title: string, text?: string, options?: NotifyOptions) {
    setToast((previous) => ({
      id: (previous?.id ?? 0) + 1,
      title,
      text,
      ...options,
    }));
  }

  // ---------- Korpa ----------

  function addToCart(product: ShopItem, quantity = 1) {
    if (product.status !== "ACTIVE") {
      notify("Proizvod trenutno nije dostupan", product.name, {
        tone: "error",
      });
      return;
    }
    const existing = cart.find((line) => line.slug === product.slug);
    setCart(
      existing
        ? cart.map((line) =>
            line.slug === product.slug
              ? { ...line, quantity: Math.min(line.quantity + quantity, 99) }
              : line,
          )
        : [...cart, { slug: product.slug, quantity }],
    );
    notify("Dodano u korpu", `${quantity} × ${product.name}`, {
      to: "/cart",
      toLabel: "Pogledaj korpu",
    });
  }

  function setCartQuantity(slug: string, quantity: number) {
    const next = Math.max(1, Math.min(99, Math.floor(quantity)));
    setCart(
      cart.map((line) =>
        line.slug === slug ? { ...line, quantity: next } : line,
      ),
    );
  }

  function removeFromCart(slug: string) {
    setCart(cart.filter((line) => line.slug !== slug));
  }

  function clearCart() {
    setCart([]);
  }

  // ---------- Lista želja ----------

  function toggleWish(product: ShopItem) {
    const wished = wishlist.includes(product.slug);
    setWishlist(
      wished
        ? wishlist.filter((slug) => slug !== product.slug)
        : [...wishlist, product.slug],
    );
    if (wished) notify("Uklonjeno iz liste želja", product.name);
    else
      notify("Sačuvano u listu želja", product.name, {
        to: "/wishlist",
        toLabel: "Otvori listu",
      });
  }

  // ---------- Poređenje ----------

  function toggleCompare(product: ShopItem) {
    if (compare.includes(product.slug)) {
      setCompareLines(
        compareLines.filter((line) => line.slug !== product.slug),
      );
      notify("Uklonjeno iz poređenja", product.name);
      return;
    }

    // Kategoriju nosi sam proizvod; u poređenju je pamtimo uz slug.
    const current = compareLines[0];
    if (current && current.category !== product.category) {
      notify(
        "Poređenje nije moguće",
        `U poređenju su proizvodi iz druge kategorije. Porede se samo proizvodi iste kategorije (${product.categoryName ?? product.category}).`,
        { tone: "error", to: "/compare", toLabel: "Otvori poređenje" },
      );
      return;
    }

    if (compareLines.length >= COMPARE_LIMIT) {
      notify(
        "Poređenje je puno",
        `Možete porediti najviše ${COMPARE_LIMIT} proizvoda. Uklonite jedan da biste dodali novi.`,
        {
          tone: "error",
          to: "/compare",
          toLabel: "Otvori poređenje",
        },
      );
      return;
    }

    setCompareLines([
      ...compareLines,
      { slug: product.slug, category: product.category },
    ]);
    notify(
      "Dodano u poređenje",
      `${product.name} · ${compareLines.length + 1} od ${COMPARE_LIMIT}`,
      {
        to: "/compare",
        toLabel: "Uporedi",
      },
    );
  }

  function removeFromCompare(slug: string) {
    setCompareLines(compareLines.filter((line) => line.slug !== slug));
  }

  function clearCompare() {
    setCompareLines([]);
  }

  const value: ShopUi = {
    ready,
    cart,
    cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
    addToCart,
    setCartQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWish,
    compare,
    toggleCompare,
    removeFromCompare,
    clearCompare,
    notify,
  };

  const isError = toast?.tone === "error";

  return (
    <ShopUiContext.Provider value={value}>
      {children}

      {/* Poruka u uglu ekrana; aria-live je čita korisnicima čitača ekrana */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
      >
        {toast && (
          <div
            key={toast.id}
            role={isError ? "alert" : undefined}
            className="ns-toast pointer-events-auto relative flex w-full max-w-sm items-start gap-4 overflow-hidden rounded-2xl bg-biscay py-4 pr-4 pl-4 text-snow shadow-[0_24px_60px_-20px_rgba(17,40,96,0.7)]"
          >
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full",
                isError ? "bg-persimmon text-snow" : "bg-aqua text-biscay",
              )}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  className="ns-check-path"
                  d={isError ? "M12 6v8m0 3.5v.5" : "m5 12.5 4.5 4.5L19 7.5"}
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="min-w-0 flex-1 self-center">
              <span className="block text-[15px] font-semibold tracking-[0.02em]">
                {toast.title}
              </span>
              {toast.text && (
                <span
                  className={cn(
                    "block text-sm text-white/70",
                    !isError && "truncate",
                  )}
                >
                  {toast.text}
                </span>
              )}
              {toast.to && (
                <Link
                  to={toast.to}
                  onClick={() => setToast(null)}
                  className="mt-1.5 inline-block text-sm font-semibold text-aqua underline underline-offset-4"
                >
                  {toast.toLabel ?? "Otvori"}
                </Link>
              )}
            </span>
            <button
              type="button"
              aria-label="Zatvori poruku"
              onClick={() => setToast(null)}
              className="grid size-8 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" size={16} />
            </button>
            {/* linija koja "curi" – kad stigne do kraja, poruka se sama zatvara */}
            <span
              aria-hidden="true"
              className={cn(
                "ns-toast-timer absolute inset-x-0 bottom-0 h-0.5",
                isError ? "bg-persimmon" : "bg-aqua",
              )}
              style={isError ? { animationDuration: "6s" } : undefined}
              onAnimationEnd={() => setToast(null)}
            />
          </div>
        )}
      </div>
    </ShopUiContext.Provider>
  );
}
