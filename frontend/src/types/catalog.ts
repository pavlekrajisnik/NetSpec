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
