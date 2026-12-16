import { CART_MAX_QUANTITY } from "@/data/site";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { ApiError } from "@/lib/api";
import { cartApi } from "@/lib/cart-api";
import type { Cart } from "@/types/cart";
import { cn } from "@/utils";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  COMPARE_LIMIT,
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

// ---------- Korpa: pomoćne funkcije ----------

/** Prazna korpa (prazna korpa ne prikazuje obračun, pa iznosi nisu bitni). */
function emptyCart(): Cart {
  return {
    items: [],
    itemCount: 0,
    subtotal: 0,
    shippingCost: 0,
    total: 0,
    freeShippingThreshold: 0,
    maxQuantity: CART_MAX_QUANTITY,
    hasUnavailableItems: false,
  };
}

function countItems(items: Cart["items"]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Poruka greške sa servera ili opšta poruka kad server ne odgovara. */
function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Server nije dostupan. Pokušajte ponovo.";
}

export function ShopUiProvider({ ready, children }: ShopUiProviderProps) {
  // Korpa sa servera (vezana za ključ ovog pregledača); null dok se učitava
  const [cart, setCart] = useState<Cart | null>(null);

  // Izmjene korpe idu serveru jedna za drugom (red čekanja), da odgovori
  // ne stignu pomiješanim redoslijedom. Odgovor se prikazuje tek kad
  // stigne i posljednji – do tada ekran pokazuje "optimistično" stanje.
  const cartQueue = useRef<Promise<unknown>>(Promise.resolve());
  const pendingChanges = useRef(0);

  useEffect(() => {
    let cancelled = false;
    cartApi
      .get()
      .then((next) => {
        if (!cancelled) setCart(next);
      })
      .catch(() => {
        // Korpa ostaje prazna; sljedeća izmjena će je ponovo učitati
        if (!cancelled) setCart(emptyCart());
      });

    return () => {
      cancelled = true;
    };
  }, []);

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

  /** Odmah izmijeni prikaz, prije odgovora servera. */
  function updateLocalCart(change: (current: Cart) => Cart) {
    setCart((current) => (current ? change(current) : current));
  }

  /** Šalje izmjenu u red; vraća true ako je server prihvatio. */
  function runCartChange(request: () => Promise<Cart>): Promise<boolean> {
    pendingChanges.current += 1;

    const run = cartQueue.current.then(request).then(
      (next) => {
        pendingChanges.current -= 1;
        if (pendingChanges.current === 0) {
          setCart(next);
        }
        return true;
      },
      async (error: unknown) => {
        pendingChanges.current -= 1;
        notify("Korpa nije izmijenjena", errorMessage(error), {
          tone: "error",
        });
        // Optimistični prikaz je možda pogrešan → vrati stanje sa servera
        const fresh = await cartApi.get().catch(() => null);
        if (fresh && pendingChanges.current === 0) {
          setCart(fresh);
        }
        return false;
      },
    );

    cartQueue.current = run;
    return run;
  }

  async function addToCart(
    product: ShopItem,
    quantity = 1,
    options?: { silent?: boolean },
  ) {
    if (product.status !== "ACTIVE") {
      notify("Proizvod trenutno nije dostupan", product.name, {
        tone: "error",
      });
      return false;
    }

    const added = await runCartChange(() => cartApi.add(product.id, quantity));
    if (added && !options?.silent) {
      notify("Dodano u korpu", `${quantity} × ${product.name}`, {
        to: "/cart",
        toLabel: "Pogledaj korpu",
      });
    }
    return added;
  }

  function setCartQuantity(productId: number, quantity: number) {
    updateLocalCart((current) => {
      const items = current.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity, lineTotal: item.unitPrice * quantity }
          : item,
      );
      return { ...current, items, itemCount: countItems(items) };
    });
    void runCartChange(() => cartApi.setQuantity(productId, quantity));
  }

  function removeFromCart(productId: number) {
    updateLocalCart((current) => {
      const items = current.items.filter(
        (item) => item.productId !== productId,
      );
      return { ...current, items, itemCount: countItems(items) };
    });
    return runCartChange(() => cartApi.remove(productId));
  }

  function clearCart() {
    updateLocalCart(() => emptyCart());
    void runCartChange(cartApi.clear);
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
    cartCount: cart?.itemCount ?? 0,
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
