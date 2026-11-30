// Jedno mjesto za pozive javnog kataloga.

import { apiRequest } from "@/lib/api";
import type { PagedResponse } from "@/types/catalog";
import type {
  ShopCategory,
  ShopProductDetail,
  ShopProductListItem,
} from "@/types/shop";

/**
 * Kategorije traže skoro sve stranice (meni, podnožje, katalog), a mijenjaju se
 * rijetko. Zato se prvi poziv zapamti i svi ostali dijele isti odgovor.
 */
let categoriesPromise: Promise<ShopCategory[]> | null = null;

export function fetchCategories(): Promise<ShopCategory[]> {
  categoriesPromise ??= apiRequest<ShopCategory[]>("/catalog/categories").catch(
    (error) => {
      categoriesPromise = null; // neuspjeh se ne pamti, da sljedeći pokušaj prođe
      throw error;
    },
  );

  return categoriesPromise;
}

export function fetchProducts(
  params: URLSearchParams,
): Promise<PagedResponse<ShopProductListItem>> {
  return apiRequest<PagedResponse<ShopProductListItem>>(
    `/catalog/products?${params.toString()}`,
  );
}

export function fetchProduct(slug: string): Promise<ShopProductDetail> {
  return apiRequest<ShopProductDetail>(`/catalog/products/${slug}`);
}

/** Proizvodi po listi slugova; koriste je korpa, lista želja i poređenje. */
export async function fetchProductsBySlugs(
  slugs: string[],
): Promise<ShopProductListItem[]> {
  if (slugs.length === 0) {
    return [];
  }

  const params = new URLSearchParams({ pageSize: "60" });
  slugs.forEach((slug) => params.append("slug", slug));

  const result = await fetchProducts(params);

  // Vraćamo ih redoslijedom kojim ih je korisnik dodavao
  return slugs
    .map((slug) => result.items.find((item) => item.slug === slug))
    .filter((item): item is ShopProductListItem => item !== undefined);
}

/** Izdvojeni proizvodi za početnu stranu. */
export async function fetchFeatured(
  take: number,
): Promise<ShopProductListItem[]> {
  const params = new URLSearchParams({
    featured: "true",
    pageSize: String(take),
    sort: "newest",
  });

  const result = await fetchProducts(params);
  return result.items;
}

/** Najnoviji proizvodi; koriste se tamo gdje nema podataka o prodaji. */
export async function fetchNewest(
  take: number,
): Promise<ShopProductListItem[]> {
  const params = new URLSearchParams({
    pageSize: String(take),
    sort: "newest",
  });

  const result = await fetchProducts(params);
  return result.items;
}
