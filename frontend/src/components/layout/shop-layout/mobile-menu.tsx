import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { Logo } from "@/components/shop/ui/logo";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { useAuth } from "@/contexts";
import { navLinks } from "@/data/site";
import { useCategories } from "@/hooks/use-catalog";
import { type CSSProperties, useEffect } from "react";
import { Link } from "react-router";

type MobileMenuProps = {
  onClose: () => void;
};

/** Meni preko cijelog ekrana na telefonu – otvara se kao krug koji se širi iz dugmeta. */
export function MobileMenu({ onClose }: MobileMenuProps) {
  const { user, isAdmin, logout } = useAuth();
  const { wishlist, compare, cartCount } = useShopUi();
  const categories = useCategories();
  const shortcuts = [
    {
      to: "/wishlist",
      icon: "heart",
      label: "Lista želja",
      count: wishlist.length,
    },
    {
      to: "/compare",
      icon: "scale",
      label: "Poređenje",
      count: compare.length,
    },
    { to: "/cart", icon: "bag", label: "Korpa", count: cartCount },
  ] as const;

  // dok je meni otvoren, stranica ispod se ne skrola
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Meni"
      className="ns-mobile-menu fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-biscay text-snow lg:hidden"
    >
      <div className="flex h-[52px] shrink-0 items-center justify-between px-[15px]">
        <button
          type="button"
          aria-label="Zatvori meni"
          onClick={onClose}
          className="grid size-6 place-items-center"
        >
          <Icon name="close" />
        </button>
        <Logo className="origin-right scale-[0.8]" />
      </div>

      <nav
        aria-label="Mobilna navigacija"
        className="flex flex-1 flex-col gap-10 px-5 pt-8 pb-10"
      >
        <ul className="flex flex-col">
          {navLinks.map((link, i) => (
            <li
              key={link.label}
              className="overflow-hidden border-b border-white/15"
            >
              <Link
                to={link.to}
                onClick={onClose}
                className="ns-rise ns-display flex items-center justify-between py-4 text-5xl leading-none tracking-[0.02em] text-snow"
                style={{ "--i": i, "--d": "250ms" } as CSSProperties}
              >
                {link.label}
                <Icon name="arrow-up-right" size={28} className="text-aqua" />
              </Link>
            </li>
          ))}
        </ul>

        <ul
          className="ns-rise flex flex-wrap gap-2"
          style={{ "--d": "600ms" } as CSSProperties}
        >
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to={`/kategorija/${category.slug}`}
                onClick={onClose}
                className="block rounded-full border border-white/30 px-4 py-2 text-sm font-semibold"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>

        <ul
          className="ns-rise grid grid-cols-3 gap-2"
          style={{ "--d": "650ms" } as CSSProperties}
        >
          {shortcuts.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onClose}
                className="flex flex-col items-center gap-2 rounded-xl bg-white/10 px-2 py-4 text-sm font-semibold"
              >
                <Icon name={item.icon} />
                <span>
                  {item.label}
                  {item.count > 0 && (
                    <span className="text-aqua"> ({item.count})</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="ns-rise mt-auto flex flex-col gap-3"
          style={{ "--d": "700ms" } as CSSProperties}
        >
          {user ? (
            <>
              <p className="text-white/70">Zdravo, {user.firstName}</p>
              <Link
                to="/profil"
                onClick={onClose}
                className="font-semibold text-aqua underline underline-offset-4"
              >
                Moj profil
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={onClose}
                  className="font-semibold text-aqua underline underline-offset-4"
                >
                  Admin panel
                </Link>
              )}
              <ShopButton
                size="lg"
                block
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                Odjava
              </ShopButton>
            </>
          ) : (
            <>
              <ShopButton to="/login" size="lg" block>
                Prijava
              </ShopButton>
              <Link
                to="/register"
                onClick={onClose}
                className="py-2 text-center font-semibold underline underline-offset-4"
              >
                Registracija
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
