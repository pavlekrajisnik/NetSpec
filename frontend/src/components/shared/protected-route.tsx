import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/contexts";
import { Navigate, Outlet, useLocation } from "react-router";

type ProtectedRouteProps = {
  requireAdmin?: boolean;
};

// Štiti stranice: pušta samo prijavljene, a sa requireAdmin samo administratore
export default function ProtectedRoute({
  requireAdmin = false,
}: ProtectedRouteProps) {
  const { user, isLoading, isAdmin } = useAuth();
  const location = useLocation();

  // 1. AuthContext još provjerava token kod servera: čekamo odgovor
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  // 2. Gost: na prijavu, uz pamćenje stranice koju je htio otvoriti
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // 3. Prijavljen, ali nije admin: nazad na prodavnicu
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // 4. Sve u redu: prikaži stranicu koju ova ruta štiti
  return <Outlet />;
}
