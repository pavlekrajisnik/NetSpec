// Tipovi kataloga; odgovaraju DTO-ovima na backendu (Dtos/Catalog)

// = CategoryResponse.cs
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
}

// = CategoryRequest.cs
export interface CategoryInput {
  name: string;
  slug: string | null;
  description: string | null;
  icon: string | null;
  sortOrder: number;
}

// = ManufacturerResponse.cs
export interface Manufacturer {
  id: number;
  name: string;
  slug: string;
  logoPath: string | null;
  website: string | null;
  description: string | null;
}

export type SpecDataType = "NUMBER" | "TEXT" | "BOOLEAN" | "ENUM";

// = SpecificationDefinitionResponse.cs
export interface SpecificationDefinition {
  id: number;
  categoryId: number;
  name: string;
  code: string;
  dataType: SpecDataType;
  unit: string | null;
  options: string[];
  groupName: string | null;
  isRequired: boolean;
  isFilterable: boolean;
  isComparable: boolean;
  isKey: boolean;
  sortOrder: number;
}

export type ProductStatus = "ACTIVE" | "UNAVAILABLE" | "ARCHIVED";

// = ProductListItemResponse.cs
export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  manufacturerId: number;
  manufacturerName: string;
  price: number;
  status: ProductStatus;
  isFeatured: boolean;
  primaryImagePath: string | null;
  createdAt: string;
}

// = ProductImageResponse.cs
export interface ProductImage {
  id: number;
  filePath: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

// = ProductSpecValueResponse.cs
export interface ProductSpecValue {
  definitionId: number;
  code: string;
  name: string;
  dataType: SpecDataType;
  unit: string | null;
  groupName: string | null;
  sortOrder: number;
  valueNumber: number | null;
  valueText: string | null;
  valueBoolean: boolean | null;
}

// = ProductResponse.cs
export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  manufacturerId: number;
  manufacturerName: string;
  shortDescription: string | null;
  description: string | null;
  price: number;
  status: ProductStatus;
  isFeatured: boolean;
  specValues: ProductSpecValue[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

// = PagedResponse<T>.cs
export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
