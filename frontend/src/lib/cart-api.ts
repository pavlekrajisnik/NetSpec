// Pozivi korpe (K-10). Svaki poziv vraća cijelu korpu sa obračunom sa servera.
// Kupci nemaju nalog: korpa je vezana za nasumičan ključ (GUID) koji ovaj
// pregledač napravi jednom, čuva u localStorage i šalje uz svaki poziv.

import { apiRequest } from "@/lib/api";
import type { Cart } from "@/types/cart";

const CART_TOKEN_KEY = "netspec_cart_token";

/** Ključ korpe ovog pregledača; pravi se pri prvom pozivu. */
function cartToken(): string {
  let token = localStorage.getItem(CART_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(CART_TOKEN_KEY, token);
  }
  return token;
}

function cartRequest(
  path: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: unknown,
) {
  return apiRequest<Cart>(path, method, body, {
    "X-Cart-Token": cartToken(),
  });
}

export const cartApi = {
  get: () => cartRequest("/cart"),

  add: (productId: number, quantity: number) =>
    cartRequest("/cart/items", "POST", { productId, quantity }),

  setQuantity: (productId: number, quantity: number) =>
    cartRequest(`/cart/items/${productId}`, "PUT", { quantity }),

  remove: (productId: number) =>
    cartRequest(`/cart/items/${productId}`, "DELETE"),

  clear: () => cartRequest("/cart", "DELETE"),
};
