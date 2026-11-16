import { PageLoader } from "@/components/shop/motion/page-loader";
import { ShopUiProvider } from "@/components/shop/shop-ui-provider";
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { ShopFooter } from "./footer";
import { ShopHeader } from "./header";

const LOADER_KEY = "netspec_intro_seen";

/** Uvodni ekran prikazujemo jednom po posjeti i nikad uz "smanji kretanje". */
function shouldShowLoader() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return sessionStorage.getItem(LOADER_KEY) === null;
  } catch {
    return false;
  }
}

/**
 * Okvir prodavnice: zaglavlje + stranica (<Outlet />) + podnožje.
 * Ovdje živi i sve što je zajedničko za sve stranice prodavnice:
 * uvodni ekran, prelaz između stranica i skrol na vrh / na sekciju.
 */
export default function ShopLayout() {
  const { pathname, hash } = useLocation();
  const [loading, setLoading] = useState(shouldShowLoader);
  const [ready, setReady] = useState(() => !loading);

  const handleReveal = useCallback(() => {
    setReady(true);
    try {
      sessionStorage.setItem(LOADER_KEY, "1");
    } catch {
      // privatni režim pregledača – samo preskačemo pamćenje
    }
  }, []);
  const handleDone = useCallback(() => setLoading(false), []);

  // Nova stranica → skrol na vrh; link tipa "/#kategorije" → glatko do te sekcije
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);

  const isHome = pathname === "/";

  return (
    <div className="shop flex min-h-screen flex-col">
      <ShopUiProvider ready={ready}>
        <a
          href="#sadrzaj"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-aqua focus:px-5 focus:py-2 focus:font-semibold focus:text-biscay"
        >
          Preskoči na sadržaj
        </a>

        {/* key={pathname}: pri promjeni stranice zaglavlje se resetuje (zatvore se meniji) */}
        <ShopHeader key={`header-${pathname}`} overlay={isHome} />

        {/* tanka linija koja "pretrči" ekran pri svakoj promjeni stranice */}
        <div key={`bar-${pathname}`} aria-hidden="true" className="ns-route-bar fixed inset-x-0 top-0 z-[55] h-0.5 bg-aqua" />

        {/* key={pathname}: nova stranica dobija novu ulaznu animaciju */}
        <main id="sadrzaj" key={`page-${pathname}`} className={isHome ? "ns-page flex-1" : "ns-page flex-1 pt-[52px] lg:pt-[88px]"}>
          <Outlet />
        </main>

        <ShopFooter />

        {loading && <PageLoader onReveal={handleReveal} onDone={handleDone} />}
      </ShopUiProvider>
    </div>
  );
}
