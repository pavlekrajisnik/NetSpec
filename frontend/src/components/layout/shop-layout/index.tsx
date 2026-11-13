import { Link, Outlet } from "react-router";

// Privremeni okvir prodavnice. Pravi izgled po Figma dizajnu dolazi u fazi 3.
export default function ShopLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-semibold text-gray-900 dark:text-white">
            Net<span className="text-brand-500">Spec</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm text-gray-700 dark:text-gray-300">
            <Link to="/" className="hover:text-brand-500">
              Početna
            </Link>
            <Link to="/login" className="hover:text-brand-500">
              Prijava
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
            >
              Registracija
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500 dark:border-gray-800">
        NetSpec · mrežna i telekomunikaciona oprema
      </footer>
    </div>
  );
}
