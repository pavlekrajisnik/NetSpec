import { COMPARE_LIMIT, type Product, categoryLabels, findProduct } from "@/data/shop";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { cn } from "@/utils";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { type CartLine, type NotifyOptions, type ShopUi, ShopUiContext } from "./shop-ui-context";
import { Icon } from "./ui/icon";

type Toast = { id: number; title: string; text?: string } & NotifyOptions;

type ShopUiProviderProps = {
  ready: boolean;
  children: ReactNode;
};

// ---------- Čitanje iz localStorage: propuštamo samo ono što je sigurno ispravno ----------

/** Lista slugova: zadržavamo samo postojeće proizvode, bez duplikata. */
function sanitizeSlugs(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const slugs = raw.filter((item): item is string => typeof item === "string" && findProduct(item) !== undefined);
  return [...new Set(slugs)];
}

function sanitizeCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const lines: CartLine[] = [];
  for (const item of raw) {
    const slug = (item as CartLine | null)?.slug;
    const quantity = Math.floor(Number((item as CartLine | null)?.quantity));
    const known = typeof slug === "string" && findProduct(slug) !== undefined;
    if (known && quantity >= 1 && !lines.some((line) => line.slug === slug)) {
      lines.push({ slug, quantity: Math.min(quantity, 99) });
    }
  }
  return lines;
}

/** Poređenje: uz gornje provjere, svi moraju biti iz kategorije prvog proizvoda. */
function sanitizeCompare(raw: unknown): string[] {
  const slugs = sanitizeSlugs(raw);
  const category = findProduct(slugs[0])?.category;
  return slugs.filter((slug) => findProduct(slug)?.category === category).slice(0, COMPARE_LIMIT);
}

export function ShopUiProvider({ ready, children }: ShopUiProviderProps) {
  const [cart, setCart] = usePersistentState("netspec_cart", sanitizeCart);
  const [wishlist, setWishlist] = usePersistentState("netspec_wishlist", sanitizeSlugs);
  const [compare, setCompare] = usePersistentState("netspec_compare", sanitizeCompare);
  const [toast, setToast] = useState<Toast | null>(null);

  function notify(title: string, text?: string, options?: NotifyOptions) {
    setToast((previous) => ({ id: (previous?.id ?? 0) + 1, title, text, ...options }));
  }

  // ---------- Korpa ----------

  function addToCart(product: Product, quantity = 1) {
    if (product.status !== "ACTIVE") {
      notify("Proizvod trenutno nije dostupan", product.name, { tone: "error" });
      return;
    }
    const existing = cart.find((line) => line.slug === product.slug);
    setCart(
      existing
        ? cart.map((line) =>
            line.slug === product.slug ? { ...line, quantity: Math.min(line.quantity + quantity, 99) } : line,
          )
        : [...cart, { slug: product.slug, quantity }],
    );
    notify("Dodano u korpu", `${quantity} × ${product.name}`, { to: "/cart", toLabel: "Pogledaj korpu" });
  }

  function setCartQuantity(slug: string, quantity: number) {
    const next = Math.max(1, Math.min(99, Math.floor(quantity)));
    setCart(cart.map((line) => (line.slug === slug ? { ...line, quantity: next } : line)));
  }

  function removeFromCart(slug: string) {
    setCart(cart.filter((line) => line.slug !== slug));
  }

  function clearCart() {
    setCart([]);
  }

  // ---------- Lista želja ----------

  function toggleWish(product: Product) {
    const wished = wishlist.includes(product.slug);
    setWishlist(wished ? wishlist.filter((slug) => slug !== product.slug) : [...wishlist, product.slug]);
    if (wished) notify("Uklonjeno iz liste želja", product.name);
    else notify("Sačuvano u listu želja", product.name, { to: "/wishlist", toLabel: "Otvori listu" });
  }

  // ---------- Poređenje ----------

  function toggleCompare(product: Product) {
    if (compare.includes(product.slug)) {
      setCompare(compare.filter((slug) => slug !== product.slug));
      notify("Uklonjeno iz poređenja", product.name);
      return;
    }

    // Kategoriju čitamo iz modela proizvoda (product.category), nikad iz naziva.
    const current = findProduct(compare[0]);
    if (current && current.category !== product.category) {
      notify(
        "Poređenje nije moguće",
        `U poređenju su ${categoryLabels[current.category]}, a ovaj proizvod je iz kategorije ${categoryLabels[product.category]}. Porede se samo proizvodi iste kategorije.`,
        { tone: "error", to: "/compare", toLabel: "Otvori poređenje" },
      );
      return;
    }

    if (compare.length >= COMPARE_LIMIT) {
      notify("Poređenje je puno", `Možete porediti najviše ${COMPARE_LIMIT} proizvoda. Uklonite jedan da biste dodali novi.`, {
        tone: "error",
        to: "/compare",
        toLabel: "Otvori poređenje",
      });
      return;
    }

    setCompare([...compare, product.slug]);
    notify("Dodano u poređenje", `${product.name} · ${compare.length + 1} od ${COMPARE_LIMIT}`, {
      to: "/compare",
      toLabel: "Uporedi",
    });
  }

  function removeFromCompare(slug: string) {
    setCompare(compare.filter((item) => item !== slug));
  }

  function clearCompare() {
    setCompare([]);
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
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6">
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
              <span className="block text-[15px] font-semibold tracking-[0.02em]">{toast.title}</span>
              {toast.text && (
                <span className={cn("block text-sm text-white/70", !isError && "truncate")}>{toast.text}</span>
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
              className={cn("ns-toast-timer absolute inset-x-0 bottom-0 h-0.5", isError ? "bg-persimmon" : "bg-aqua")}
              style={isError ? { animationDuration: "6s" } : undefined}
              onAnimationEnd={() => setToast(null)}
            />
          </div>
        )}
      </div>
    </ShopUiContext.Provider>
  );
}
