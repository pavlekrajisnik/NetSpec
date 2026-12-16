import type { Cart } from "@/types/cart";
import { createContext, useContext } from "react";

// Zajedničko stanje prodavnice koje treba više komponenti odjednom:
// korpa, lista želja, poređenje i poruka ("tost") u uglu ekrana.
// Korpa je u bazi, vezana za ključ pregledača (kupci nemaju nalog);
// lista želja i poređenje su u localStorage.

/** Najviše proizvoda u poređenju odjednom. */
export const COMPARE_LIMIT = 4;

/**
 * Najmanji opis proizvoda koji je korpi, listi želja i poređenju potreban.
 * Namjerno kratak, da ga zadovolji i proizvod iz baze i stari (mock) proizvod.
 */
export type ShopItem = {
  /** ID proizvoda; korpa na serveru radi sa ID-jem. */
  id: number;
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

  /** Korpa sa servera; null dok se učitava. */
  cart: Cart | null;
  /** Ukupan broj komada u korpi (za značku u zaglavlju). */
  cartCount: number;
  /**
   * Vraća true ako je proizvod dodan.
   * silent: bez poruke (kad se dodaje više proizvoda odjednom).
   */
  addToCart: (
    product: ShopItem,
    quantity?: number,
    options?: { silent?: boolean },
  ) => Promise<boolean>;
  setCartQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => Promise<boolean>;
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
