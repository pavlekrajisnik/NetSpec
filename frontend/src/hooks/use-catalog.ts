import {
  fetchCategories,
  fetchProduct,
  fetchProductsBySlugs,
} from "@/lib/catalog-api";
import type {
  ShopCategory,
  ShopProductDetail,
  ShopProductListItem,
} from "@/types/shop";
import { useEffect, useState } from "react";

/** Kategorije iz baze; dijeli isti zahtjev sa ostalim komponentama. */
export function useCategories(): ShopCategory[] {
  const [categories, setCategories] = useState<ShopCategory[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetchCategories()
      .then((loaded) => {
        if (!cancelled) {
          setCategories(loaded);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return categories;
}

export type SlugProducts = {
  products: ShopProductListItem[];
  isLoading: boolean;
};

/**
 * Pretvara listu slugova (iz korpe, želja ili poređenja) u prave proizvode.
 * Proizvodi kojih više nema u katalogu jednostavno izostanu.
 */
export function useProductsBySlugs(slugs: string[]): SlugProducts {
  const [products, setProducts] = useState<ShopProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(slugs.length > 0);

  // Lista se poredi po sadržaju, da se zahtjev ne ponavlja na svako iscrtavanje
  const key = slugs.join(",");

  useEffect(() => {
    const wanted = key === "" ? [] : key.split(",");

    let cancelled = false;

    const load = async () => {
      setIsLoading(wanted.length > 0);

      try {
        const loaded = await fetchProductsBySlugs(wanted);
        if (!cancelled) {
          setProducts(loaded);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [key]);

  return { products, isLoading };
}

export type DetailProducts = {
  products: ShopProductDetail[];
  isLoading: boolean;
};

/** Puni podaci (sa svim specifikacijama) za listu slugova; koristi poređenje. */
export function useProductDetails(slugs: string[]): DetailProducts {
  const [products, setProducts] = useState<ShopProductDetail[]>([]);
  const [isLoading, setIsLoading] = useState(slugs.length > 0);

  const key = slugs.join(",");

  useEffect(() => {
    const wanted = key === "" ? [] : key.split(",");

    let cancelled = false;

    const load = async () => {
      setIsLoading(wanted.length > 0);

      try {
        // Svi zahtjevi kreću odjednom; Promise.all čeka da svi završe
        const loaded = await Promise.all(
          wanted.map((slug) => fetchProduct(slug).catch(() => null)),
        );

        if (!cancelled) {
          setProducts(
            loaded.filter((item): item is ShopProductDetail => item !== null),
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [key]);

  return { products, isLoading };
}
