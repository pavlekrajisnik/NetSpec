import { PageMeta } from "@/components/shared/page-meta";
import { BestSellers } from "./sections/best-sellers";
import { Categories } from "./sections/categories";
import { Featured } from "./sections/featured";
import { Hero } from "./sections/hero";
import { Promotion } from "./sections/promotion";
import { Testimonials } from "./sections/testimonials";
import { TrustBar } from "./sections/trust-bar";

/** Početna stranica prodavnice – redoslijed sekcija prati Figma dizajn. */
export default function HomePage() {
  return (
    <>
      <PageMeta
        title="NetSpec – mrežna i telekomunikaciona oprema"
        description="Online prodavnica rutera, svičeva, Wi-Fi opreme, optike i kablova."
      />
      <Hero />
      <TrustBar />
      <BestSellers />
      <Categories />
      <Featured />
      <Promotion />
      <Testimonials />
    </>
  );
}
