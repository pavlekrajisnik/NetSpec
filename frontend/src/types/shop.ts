// Tipovi javnog kataloga; preslikavaju Dtos/Shop na backendu.

import type { ProductSpecValue } from "./catalog";

export type ShopProductStatus = "ACTIVE" | "UNAVAILABLE";

// = ShopCategoryResponse.cs
export interface ShopCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
  productCount: number;
}

// = ShopSpecChipResponse.cs
export interface ShopSpecChip {
  name: string;
  value: string;
}

// = ShopProductListItemResponse.cs
export interface ShopProductListItem {
  id: number;
  name: string;
  slug: string;
  sku: string;
  categoryName: string;
  categorySlug: string;
  categoryIcon: string | null;
  manufacturerName: string;
  manufacturerSlug: string;
  price: number;
  status: ShopProductStatus;
  isFeatured: boolean;
  shortDescription: string | null;
  imagePath: string | null;
  keySpecs: ShopSpecChip[];
}

// = ShopProductDetailResponse.cs
export interface ShopProductDetail {
  id: number;
  name: string;
  slug: string;
  sku: string;
  categoryName: string;
  categorySlug: string;
  categoryIcon: string | null;
  manufacturerName: string;
  manufacturerSlug: string;
  price: number;
  status: ShopProductStatus;
  isFeatured: boolean;
  shortDescription: string | null;
  description: string | null;
  imagePaths: string[];
  specValues: ProductSpecValue[];
}

// = ShopFilterManufacturerResponse.cs
export interface ShopFilterManufacturer {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

// = ShopSpecFilterResponse.cs
export interface ShopSpecFilter {
  code: string;
  name: string;
  dataType: "NUMBER" | "TEXT" | "BOOLEAN" | "ENUM";
  unit: string | null;
  groupName: string | null;
  sortOrder: number;
  minValue: number | null;
  maxValue: number | null;
  options: string[];
}

// = ShopFiltersResponse.cs
export interface ShopFilters {
  categorySlug: string;
  categoryName: string;
  productCount: number;
  minPrice: number;
  maxPrice: number;
  manufacturers: ShopFilterManufacturer[];
  specs: ShopSpecFilter[];
}
