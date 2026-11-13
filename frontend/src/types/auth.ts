// Tipovi koji odgovaraju DTO-ovima na backendu (Dtos/Auth)

export type Role = "USER" | "ADMIN";

// = UserResponse.cs
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
}

// = AuthResponse.cs
export interface AuthResponse {
  token: string;
  user: User;
}
