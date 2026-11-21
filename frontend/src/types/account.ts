// Tipovi koji odgovaraju DTO-ovima na backendu (Dtos/Account)

// = ProfileResponse.cs
export interface Profile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  addressStreet: string | null;
  addressCity: string | null;
  addressPostalCode: string | null;
  addressCountry: string | null;
}
