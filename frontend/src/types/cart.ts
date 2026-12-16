// Tipovi korpe; preslikavaju Dtos/Cart na backendu.

import type { ShopProductStatus, ShopSpecChip } from "./shop";

// = CartItemResponse.cs
export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  sku: string;
  manufacturerName: string;
  categoryIcon: string | null;
  imagePath: string | null;
  keySpecs: ShopSpecChip[];
  status: ShopProductStatus | "ARCHIVED";
  isAvailable: boolean;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

// = CartResponse.cs
export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingThreshold: number;
  maxQuantity: number;
  hasUnavailableItems: boolean;
}
