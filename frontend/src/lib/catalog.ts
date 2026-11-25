import type { ProductStatus } from "@/types/catalog";

/** Nazivi statusa proizvoda za prikaz korisniku. */
export const productStatusLabels: Record<ProductStatus, string> = {
  ACTIVE: "Dostupan",
  UNAVAILABLE: "Nedostupan",
  ARCHIVED: "Arhiviran",
};

/** Boje oznake statusa u tabeli. */
export const productStatusClasses: Record<ProductStatus, string> = {
  ACTIVE:
    "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400",
  UNAVAILABLE:
    "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-400",
  ARCHIVED: "bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400",
};

/** Cijena u formatu "189,00 €". */
export const formatPrice = (value: number) =>
  `${value.toLocaleString("sr-Latn-BA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
