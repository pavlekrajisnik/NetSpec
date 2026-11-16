import { apiRequest, tokenStorage } from "@/lib/api";
import type { AuthResponse, User } from "@/types/auth";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// Podaci iz forme za prijavu (= LoginRequest.cs)
export interface LoginData {
  email: string;
  password: string;
}

// Podaci iz forme za registraciju (= RegisterRequest.cs)
export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

// Šta AuthContext nudi svim stranicama
type AuthContextType = {
  user: User | null; // prijavljeni korisnik ili null (gost)
  isLoading: boolean; // true dok pri otvaranju stranice provjeravamo token
  isAdmin: boolean; // skraćenica za user?.role === "ADMIN"
  login: (data: LoginData) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Ako u ladici postoji token, na početku "učitavamo" dok ne provjerimo ko je to
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);

  // Pri otvaranju ili osvježavanju stranice: postoji li sačuvan token i da li još važi?
  useEffect(() => {
    if (!tokenStorage.get()) {
      return;
    }

    apiRequest<User>("/auth/me")
      .then((me) => setUser(me))
      .catch(() => tokenStorage.clear()) // token istekao ili nevažeći → obriši ga
      .finally(() => setIsLoading(false));
  }, []);

  // Zajedničko za prijavu i registraciju: spremi narukvicu i zapamti korisnika
  const saveSession = (response: AuthResponse) => {
    tokenStorage.set(response.token);
    setUser(response.user);
    return response.user;
  };

  const login = async (data: LoginData) => {
    const response = await apiRequest<AuthResponse>("/auth/login", "POST", data);
    return saveSession(response);
  };

  const register = async (data: RegisterData) => {
    const response = await apiRequest<AuthResponse>("/auth/register", "POST", data);
    return saveSession(response);
  };

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAdmin: user?.role === "ADMIN",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
