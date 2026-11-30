import { createContext, useContext } from "react";

// Zajedničko stanje prodavnice koje treba više komponenti odjednom:
// korpa, lista želja, poređenje i poruka ("tost") u uglu ekrana.
// Čuva se u localStorage – kad backend dobije korpu, ovdje će se
// pozivati API, a komponente se neće mijenjati.

export type CartLine = { slug: string; quantity: number };

/** Najviše proizvoda u poređenju odjednom. */
export const COMPARE_LIMIT = 4;

/**
 * Najmanji opis proizvoda koji je korpi, listi želja i poređenju potreban.
 * Namjerno kratak, da ga zadovolji i proizvod iz baze i stari (mock) proizvod.
 */
export type ShopItem = {
  slug: string;
  name: string;
  status: string;
  /** Ključ kategorije; poređenje dozvoljava samo proizvode iz iste. */
  category: string;
  /** Naziv kategorije za poruku korisniku; ako ga nema, koristi se ključ. */
  categoryName?: string;
};

/** Red u poređenju: uz slug se pamti i kategorija, jer je nemamo gdje potražiti. */
export type CompareLine = { slug: string; category: string };

export type NotifyOptions = {
  /** "error" = crvenkasta poruka upozorenja (npr. blokirano poređenje). */
  tone?: "success" | "error";
  /** Link u poruci, npr. "Pogledaj korpu". */
  to?: string;
  toLabel?: string;
};

export type ShopUi = {
  /** true kad je uvodni ekran završio → stranica smije pokrenuti svoje animacije. */
  ready: boolean;

  cart: CartLine[];
  /** Ukupan broj komada u korpi (za značku u zaglavlju). */
  cartCount: number;
  addToCart: (product: ShopItem, quantity?: number) => void;
  setCartQuantity: (slug: string, quantity: number) => void;
  removeFromCart: (slug: string) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWish: (product: ShopItem) => void;

  /** Slugovi proizvoda u poređenju – uvijek svi iz iste kategorije. */
  compare: string[];
  toggleCompare: (product: ShopItem) => void;
  removeFromCompare: (slug: string) => void;
  clearCompare: () => void;

  notify: (title: string, text?: string, options?: NotifyOptions) => void;
};

export const ShopUiContext = createContext<ShopUi | null>(null);

export function useShopUi() {
  const context = useContext(ShopUiContext);
  if (!context) throw new Error("useShopUi mora biti unutar <ShopUiProvider>");
  return context;
}
