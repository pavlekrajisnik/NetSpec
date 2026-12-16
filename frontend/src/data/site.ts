// Statički sadržaj prodavnice: naslovi, ilustracije, navigacija i podnožje.
// Proizvodi i kategorije dolaze iz baze (lib/catalog-api.ts), ne odavde.

import type { DeviceKind } from "@/lib/shop-visual";

// ---------- Početna stranica ----------

export type HeroSlide = {
  title: string;
  text: string;
  cta: string;
  to: string;
  visual: DeviceKind;
};

export const heroSlides: HeroSlide[] = [
  {
    title: "Posljednji ruter koji ćete kupiti",
    text: "Wi-Fi 7, 10G uplink i stabilnost provjerena pod punim opterećenjem – oprema građena da traje godinama, ne sezonama.",
    cta: "Pogledaj rutere",
    to: "/kategorija/ruteri",
    visual: "router",
  },
  {
    title: "Okosnica mreže bez uskog grla",
    text: "Upravljivi svičevi sa PoE+ napajanjem i 10G SFP+ uplinkom – za rek koji raste zajedno sa vašom firmom.",
    cta: "Pogledaj svičeve",
    to: "/kategorija/switchevi",
    visual: "switch",
  },
  {
    title: "Signal u svakom uglu objekta",
    text: "Access pointi sa 6 GHz opsegom i mesh podrškom pokrivaju kancelarije, hale i domove bez mrtvih zona.",
    cta: "Istraži Wi-Fi",
    to: "/kategorija/access-pointi",
    visual: "ap",
  },
];

export const trustItems = [
  { icon: "shield", label: "Garancija 24 mjeseca" },
  { icon: "truck", label: "Besplatna dostava iznad 100 €" },
  { icon: "package", label: "Isporuka za 24–48 h" },
  { icon: "headset", label: "Stručna tehnička podrška" },
  { icon: "percent", label: "Posebne cijene za firme" },
] as const;

export type CategoryTile = {
  /** Slug kategorije u bazi. */
  slug: string;
  title: string;
  text: string;
  visual: DeviceKind;
};

/** Prve dvije pločice su velike, ostale male (kao u Figma mozaiku). */
export const categoryTiles: CategoryTile[] = [
  {
    slug: "ruteri",
    title: "Ruteri",
    text: "Od kućnih do core rutera",
    visual: "router",
  },
  {
    slug: "switchevi",
    title: "Switchevi",
    text: "PoE, 10G i agregacija",
    visual: "switch",
  },
  {
    slug: "access-pointi",
    title: "Access pointi",
    text: "Pokrivanje bez mrtvih zona",
    visual: "ap",
  },
  {
    slug: "sfp-moduli",
    title: "SFP moduli",
    text: "Optika i 10G uplink",
    visual: "sfp",
  },
  {
    slug: "mrezni-kablovi",
    title: "Kablovi",
    text: "Cat6A, konektori, alat",
    visual: "cable",
  },
];

/** Tačke na crtežu rutera; x i y su procenti unutar crteža (4:3). */
export const featuredHotspots = [
  {
    x: 15.8,
    y: 21,
    title: "Spoljne antene",
    text: "Usmjeravaju signal ka uređajima (beamforming).",
  },
  {
    x: 28.8,
    y: 75,
    title: "Statusne LED diode",
    text: "Na prvi pogled vidiš stanje svake veze.",
  },
  {
    x: 77,
    y: 75,
    title: "Brzi WAN i LAN portovi",
    text: "Spremni za optički internet nove generacije.",
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  visual: DeviceKind;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Zamijenili smo tri stara sviča jednim upravljivim modelom. Kamere i telefoni se napajaju preko PoE-a, a rek je konačno uredan.",
    name: "Miloš R.",
    role: "Sistem administrator",
    visual: "switch",
  },
  {
    quote:
      "Novi ruter pokriva cijeli sprat bez pojačivača. Podešavanje je trajalo deset minuta, a video-pozivi više ne seckaju.",
    name: "Amra H.",
    role: "Vlasnica arhitektonskog studija",
    visual: "router",
  },
  {
    quote:
      "Naručio sam SFP+ module i patch kablove u petak, u ponedjeljak je 10G veza između dvije zgrade već radila.",
    name: "Nemanja K.",
    role: "Mrežni inženjer",
    visual: "sfp",
  },
  {
    quote:
      "Podrška mi je pomogla da izaberem access pointe prema tlocrtu hale. Signal je sada stabilan i u najdaljem uglu magacina.",
    name: "Jelena S.",
    role: "Rukovodilac logistike",
    visual: "ap",
  },
];

// ---------- Stranica proizvoda ----------

export const purchasePerks = [
  { icon: "truck", label: "Besplatna dostava za narudžbe iznad 100 €." },
  { icon: "package", label: "Isporuka za 2–4 radna dana." },
  { icon: "shield", label: "Garancija 24 mjeseca." },
] as const;

// ---------- Korpa ----------

// Obračun (dostava, ukupno) računa server – vidi Services/CartPricing.cs.

/** Najviše komada istog proizvoda u korpi (= CartPricing.MaxQuantity). */
export const CART_MAX_QUANTITY = 10;

// ---------- Navigacija i podnožje ----------

export const navLinks = [
  { label: "Proizvodi", to: "/proizvodi", menu: true },
  { label: "Kategorije", to: "/#kategorije", menu: false },
  { label: "Izdvojeno", to: "/#akcija", menu: false },
  { label: "Utisci", to: "/#utisci", menu: false },
] as const;

export const footerColumns = [
  {
    title: "Brzi linkovi",
    links: [
      { label: "Ruteri", to: "/kategorija/ruteri" },
      { label: "Switchevi", to: "/kategorija/switchevi" },
      { label: "Access pointi", to: "/kategorija/access-pointi" },
      { label: "SFP moduli", to: "/kategorija/sfp-moduli" },
      { label: "Mrežni kablovi", to: "/kategorija/mrezni-kablovi" },
      { label: "Rack oprema", to: "/kategorija/rack-oprema" },
    ],
  },
  {
    title: "Informacije",
    links: [
      { label: "Dostava i plaćanje", to: "/proizvodi" },
      { label: "Povrat i reklamacije", to: "/proizvodi" },
      { label: "Garancija", to: "/proizvodi" },
      { label: "Česta pitanja", to: "/proizvodi" },
      { label: "Uslovi korištenja", to: "/proizvodi" },
    ],
  },
  {
    title: "Kompanija",
    links: [
      { label: "O nama", to: "/proizvodi" },
      { label: "Kontakt", to: "/proizvodi" },
    ],
  },
];
