import { ShopBadge } from "@/components/shop/ui/badge";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon, type IconName } from "@/components/shop/ui/icon";
import { Logo } from "@/components/shop/ui/logo";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ProductThumb } from "@/components/shop/product/product-thumb";
import { useAuth } from "@/contexts";
import { navLinks } from "@/data/site";
import { useCategories } from "@/hooks/use-catalog";
import { useHeaderScroll } from "@/hooks/use-header-scroll";
import { fetchFeatured } from "@/lib/catalog-api";
import { formatPrice } from "@/lib/format";
import type { ShopProductListItem } from "@/types/shop";
import { cn } from "@/utils";
import { type CSSProperties, useEffect, useState } from "react";
import { Link } from "react-router";
import { MobileMenu } from "./mobile-menu";
import { SearchPanel } from "./search-panel";

type Panel = "products" | "user" | "search" | "mobile" | null;

type ShopHeaderProps = {
  /** Na početnoj zaglavlje "lebdi" preko hero slike (providno, bijela slova). */
  overlay: boolean;
};

export function ShopHeader({ overlay }: ShopHeaderProps) {
  const { user, isAdmin, isLoading, logout } = useAuth();
  const { cartCount, wishlist, compare } = useShopUi();
  const { scrolled, hidden } = useHeaderScroll();
  const [panel, setPanel] = useState<Panel>(null);

  const categories = useCategories();
  const [featured, setFeatured] = useState<ShopProductListItem | null>(null);

  // Izdvojeni proizvod u padajućem meniju; traži se jednom
  useEffect(() => {
    let cancelled = false;

    fetchFeatured(1)
      .then((items) => {
        if (!cancelled) {
          setFeatured(items[0] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeatured(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const close = () => setPanel(null);
  const toggle = (name: Exclude<Panel, null>) =>
    setPanel((current) => (current === name ? null : name));

  // Zaglavlje je "puno" (bijelo) čim nismo na vrhu hero slike ili je nešto otvoreno
  const solid = !overlay || scrolled || panel !== null;

  // Escape zatvara otvoreni panel
  useEffect(() => {
    if (panel === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          solid
            ? "text-biscay shadow-[0_1px_0_0_#e4e4e7] backdrop-blur-md"
            : "bg-transparent text-snow",
          solid && (panel === null ? "bg-snow/90" : "bg-snow"),
          hidden && panel === null && "-translate-y-full",
        )}
        onMouseLeave={() => {
          if (panel === "products") close();
        }}
      >
        <div className="relative mx-auto flex h-[52px] max-w-[1440px] items-center px-[15px] md:px-10 lg:h-[88px] xl:px-16">
          {/* Mobilni: dugme menija */}
          <button
            type="button"
            aria-label="Otvori meni"
            aria-expanded={panel === "mobile"}
            onClick={() => toggle("mobile")}
            className="mr-auto grid size-6 place-items-center lg:hidden"
          >
            <Icon name="menu" />
          </button>

          <Link
            to="/"
            aria-label="NetSpec – početna"
            onClick={close}
            className="mr-auto lg:mr-0"
          >
            <Logo className="origin-left scale-[0.8] lg:scale-100" />
          </Link>

          {/* Desktop navigacija – centrirana kao u Figmi */}
          <nav
            aria-label="Glavna navigacija"
            className="absolute left-1/2 hidden -translate-x-1/2 lg:block"
          >
            <ul className="flex items-center gap-10">
              {navLinks.map((link) => (
                <li key={link.label}>
                  {link.menu ? (
                    <button
                      type="button"
                      aria-expanded={panel === "products"}
                      onMouseEnter={() => setPanel("products")}
                      onClick={() => toggle("products")}
                      className="ns-link ns-link-hidden gap-1 text-base leading-6 font-semibold tracking-[0.024em] uppercase"
                    >
                      {link.label}
                      <Icon
                        name="chevron-down"
                        size={20}
                        className={cn(
                          "transition-transform duration-500",
                          panel === "products" && "rotate-180",
                        )}
                      />
                    </button>
                  ) : (
                    <Link
                      to={link.to}
                      onClick={close}
                      onMouseEnter={() => {
                        if (panel === "products") close();
                      }}
                      className="ns-link ns-link-hidden text-base leading-6 font-semibold tracking-[0.024em] uppercase"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Ikonice desno */}
          <div className="flex items-center gap-6 lg:ml-auto">
            <HeaderIcon
              icon="search"
              label="Pretraga"
              active={panel === "search"}
              onClick={() => toggle("search")}
            />
            <HeaderIcon
              icon="heart"
              label={`Lista želja (${wishlist.length})`}
              count={wishlist.length}
              to="/wishlist"
              onClick={close}
              className="hidden lg:grid"
            />
            <HeaderIcon
              icon="scale"
              label={`Poređenje (${compare.length})`}
              count={compare.length}
              to="/compare"
              onClick={close}
              className="hidden lg:grid"
            />
            <HeaderIcon
              icon="user"
              label="Korisnički nalog"
              active={panel === "user"}
              onClick={() => toggle("user")}
            />
            <HeaderIcon
              icon="bag"
              label={`Korpa (${cartCount})`}
              count={cartCount}
              to="/cart"
              onClick={close}
            />
          </div>

          {/* Padajući panel naloga (prijava / odjava) */}
          {panel === "user" && (
            <div className="ns-panel absolute top-full right-[15px] w-[min(320px,calc(100vw-30px))] rounded-2xl border border-shop-line bg-snow p-5 text-shop-ink shadow-[0_30px_60px_-30px_rgba(17,40,96,0.45)] md:right-10 xl:right-16">
              {isLoading ? (
                <p className="text-sm text-shop-body">Učitavanje…</p>
              ) : user ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-sm text-shop-body">
                      Prijavljeni ste kao
                    </p>
                    <p className="text-lg font-semibold text-biscay">
                      Zdravo, {user.firstName}
                    </p>
                    <p className="truncate text-sm text-shop-body">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    to="/profil"
                    onClick={close}
                    className="ns-link w-max font-semibold text-biscay"
                  >
                    Moj profil
                    <Icon
                      name="arrow-up-right"
                      size={18}
                      className="ns-link-arrow"
                    />
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={close}
                      className="ns-link w-max font-semibold text-biscay"
                    >
                      Admin panel
                      <Icon
                        name="arrow-up-right"
                        size={18}
                        className="ns-link-arrow"
                      />
                    </Link>
                  )}
                  <ShopButton
                    variant="outline"
                    block
                    onClick={() => {
                      logout();
                      close();
                    }}
                  >
                    Odjava
                  </ShopButton>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <p className="text-[15px] leading-6 text-shop-body">
                    Prijavite se da biste pratili narudžbe i brže završili
                    kupovinu.
                  </p>
                  <ShopButton to="/login" variant="secondary" block>
                    Prijava
                  </ShopButton>
                  <p className="text-center text-sm text-shop-body">
                    Nemate nalog?{" "}
                    <Link
                      to="/register"
                      className="font-semibold text-biscay underline underline-offset-4"
                    >
                      Registracija
                    </Link>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Veliki padajući meni "Proizvodi" */}
        {panel === "products" && (
          <div className="ns-panel absolute inset-x-0 top-full hidden border-t border-shop-line bg-snow text-shop-ink shadow-[0_40px_60px_-40px_rgba(17,40,96,0.4)] lg:block">
            <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_313px] gap-16 px-10 py-10 xl:px-16">
              <ul className="grid grid-cols-3 gap-x-8 gap-y-2">
                {categories.map((category, i) => (
                  <li
                    key={category.id}
                    className="ns-rise"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <Link
                      to={`/kategorija/${category.slug}`}
                      onClick={close}
                      className="group/item flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-shop-card"
                    >
                      <ProductThumb
                        imagePath={null}
                        categoryIcon={category.icon}
                        name={category.name}
                        tint="ice"
                        className="size-16 shrink-0 rounded-lg"
                        mediaClassName="p-1 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/item:scale-125"
                      />
                      <span>
                        <span className="ns-display block text-2xl leading-7 tracking-[0.02em]">
                          {category.name}
                        </span>
                        <span className="block text-sm text-shop-body">
                          {category.productCount} proizvoda
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              {featured !== null && (
                <Link
                  to={`/products/${featured.slug}`}
                  onClick={close}
                  className="ns-rise ns-tile group/feat relative block overflow-hidden rounded-xl"
                  style={{ "--i": 3 } as CSSProperties}
                >
                  <ProductThumb
                    imagePath={featured.imagePath}
                    categoryIcon={featured.categoryIcon}
                    name={featured.name}
                    tint="ocean"
                    className="h-[200px]"
                    mediaClassName="ns-tile-media p-4"
                  />
                  <ShopBadge className="absolute top-3 left-3">
                    Istaknuto
                  </ShopBadge>
                  <span className="absolute inset-x-4 bottom-3 flex items-end justify-between text-snow">
                    <span className="text-[15px] font-semibold">
                      {featured.name}
                    </span>
                    <span className="text-[15px] font-medium">
                      {formatPrice(featured.price)}
                    </span>
                  </span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Zatamnjenje iza otvorenog panela; klik zatvara */}
      {(panel === "user" || panel === "products") && (
        <button
          type="button"
          aria-label="Zatvori"
          tabIndex={-1}
          onClick={close}
          className={cn(
            "ns-fade fixed inset-0 z-40 cursor-default",
            panel === "products" && "bg-biscay/25",
          )}
        />
      )}

      {panel === "search" && <SearchPanel onClose={close} />}
      {panel === "mobile" && <MobileMenu onClose={close} />}
    </>
  );
}

type HeaderIconProps = {
  icon: IconName;
  label: string;
  onClick: () => void;
  /** Ako postoji, ikonica je link ka toj stranici (korpa, lista želja, poređenje). */
  to?: string;
  count?: number;
  active?: boolean;
  className?: string;
};

function HeaderIcon({
  icon,
  label,
  onClick,
  to,
  count = 0,
  active,
  className,
}: HeaderIconProps) {
  const classes = cn(
    "relative grid size-6 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:scale-110",
    className,
  );
  const content = (
    <>
      <Icon name={icon} />
      {count > 0 && (
        // key = broj → svaki put kad se broj promijeni, značka "poskoči"
        <span
          key={count}
          className="ns-pop absolute -top-2 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-aqua px-1 text-[11px] leading-none font-bold text-biscay"
        >
          {count}
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        aria-label={label}
        title={label}
        onClick={onClick}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={active}
      onClick={onClick}
      className={classes}
    >
      {content}
    </button>
  );
}
