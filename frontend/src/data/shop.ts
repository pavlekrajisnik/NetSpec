// Privremeni (mock) podaci za izgled prodavnice.
// Kad backend dobije katalog, ovi nizovi se zamjenjuju pozivima apiRequest(...),
// a komponente ostaju iste jer koriste iste tipove.

export type CategoryId = "ruteri" | "svicevi" | "wifi" | "optika" | "kablovi" | "ormari" | "sigurnost";

/** Koji crtež uređaja se prikazuje dok nema pravih fotografija. */
export type DeviceKind = "router" | "switch" | "ap" | "sfp" | "cable" | "antenna" | "rack" | "firewall";

/** Isto kao u specifikaciji: dostupnost je status, ne broj komada na stanju. */
export type ProductStatus = "ACTIVE" | "UNAVAILABLE";

export type Product = {
  slug: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  badges: string[];
  /** Kratke tehničke oznake ispod naziva. */
  specs: string[];
  summary: string;
  /** Tehničke specifikacije: naziv osobine → vrijednost. Ključevi su isti za sve proizvode jedne kategorije. */
  techSpecs: Record<string, string>;
  visual: DeviceKind;
  status: ProductStatus;
};

export const categoryLabels: Record<CategoryId, string> = {
  ruteri: "Ruteri",
  svicevi: "Svičevi",
  wifi: "Wi-Fi",
  optika: "Optika",
  kablovi: "Kablovi",
  ormari: "Rek ormari",
  sigurnost: "Sigurnost",
};

/**
 * Koje specifikacije (i kojim redom) ima svaka kategorija.
 * Stranica poređenja po ovome pravi redove tabele, zato se porede samo proizvodi iste kategorije.
 */
export const categorySpecKeys: Record<CategoryId, string[]> = {
  ruteri: ["Wi-Fi standard", "Opsezi", "Maks. brzina", "WAN port", "LAN portovi", "Procesor", "RAM", "VPN", "Dimenzije"],
  svicevi: ["Tip", "Broj portova", "Brzina portova", "Uplink", "PoE budžet", "Upravljanje", "Hlađenje", "Montaža", "Napajanje"],
  wifi: ["Tip uređaja", "Wi-Fi standard", "Opsezi", "Maks. brzina", "Pojačanje antene", "Napajanje", "Montaža", "Zaštita", "Mesh"],
  optika: ["Tip", "Vrsta vlakna", "Brzina", "Talasna dužina", "Domet / dužina", "Konektor", "Plašt"],
  kablovi: ["Kategorija", "Oklop", "Dužina", "Brzina", "Frekvencija", "Plašt", "Konektor"],
  ormari: ["Visina", "Širina", "Dubina", "Nosivost", "Vrata", "Montaža"],
  sigurnost: ["Propusnost firewall-a", "IPS propusnost", "VPN propusnost", "Portovi", "SD-WAN", "Hlađenje"],
};

export const products: Product[] = [
  {
    slug: "netora-ax9000-wifi7-ruter",
    name: "Netora AX9000 Wi-Fi 7 ruter",
    brand: "Netora",
    category: "ruteri",
    price: 389,
    oldPrice: 449,
    rating: 4.9,
    reviewCount: 67,
    badges: ["Novo", "Wi-Fi 7"],
    specs: ["Tri-band", "10G WAN", "4× 2.5G LAN"],
    summary:
      "Tri-band Wi-Fi 7 ruter sa 10G WAN portom i četiri 2.5G LAN porta. Pravljen za kancelarije i zahtjevne kućne mreže u kojima je istovremeno povezano više desetina uređaja.",
    techSpecs: {
      "Wi-Fi standard": "Wi-Fi 7 (802.11be)",
      "Opsezi": "2,4 + 5 + 6 GHz",
      "Maks. brzina": "9 Gb/s",
      "WAN port": "1× 10G RJ45/SFP+",
      "LAN portovi": "4× 2.5G RJ45",
      "Procesor": "Quad-core 2,0 GHz",
      "RAM": "2 GB",
      "VPN": "WireGuard, OpenVPN, IPsec",
      "Dimenzije": "270 × 180 × 48 mm",
    },
    visual: "router",
    status: "ACTIVE",
  },
  {
    slug: "corvex-s24-poe-svic",
    name: "Corvex S24 PoE+ upravljivi svič",
    brand: "Corvex",
    category: "svicevi",
    price: 529,
    rating: 4.8,
    reviewCount: 41,
    badges: ["Najprodavanije"],
    specs: ["24× 1G PoE+", "4× SFP+", "370 W"],
    summary:
      "Upravljivi L2+ svič sa 24 gigabitna PoE+ porta i četiri 10G SFP+ uplinka. Napaja kamere, telefone i access pointe iz jednog rek uređaja.",
    techSpecs: {
      "Tip": "Upravljivi L2+",
      "Broj portova": "24",
      "Brzina portova": "1 Gb/s",
      "Uplink": "4× 10G SFP+",
      "PoE budžet": "370 W",
      "Upravljanje": "Web, CLI, SNMP",
      "Hlađenje": "Ventilatori",
      "Montaža": "19″ rek, 1U",
      "Napajanje": "Interno, 1× PSU",
    },
    visual: "switch",
    status: "ACTIVE",
  },
  {
    slug: "linkwave-u7-access-point",
    name: "Linkwave U7 Pro access point",
    brand: "Linkwave",
    category: "wifi",
    price: 189,
    rating: 4.7,
    reviewCount: 58,
    badges: ["Wi-Fi 7"],
    specs: ["6 GHz", "PoE+", "Mesh"],
    summary:
      "Plafonski Wi-Fi 7 access point sa 6 GHz opsegom i mesh podrškom. Jedan kabl donosi i podatke i napajanje.",
    techSpecs: {
      "Tip uređaja": "Plafonski access point",
      "Wi-Fi standard": "Wi-Fi 7 (802.11be)",
      "Opsezi": "2,4 + 5 + 6 GHz",
      "Maks. brzina": "5,8 Gb/s",
      "Pojačanje antene": "4 dBi (ugrađena)",
      "Napajanje": "PoE+ (802.3at)",
      "Montaža": "Plafon ili zid",
      "Zaštita": "Unutrašnja upotreba",
      "Mesh": "Da",
    },
    visual: "ap",
    status: "ACTIVE",
  },
  {
    slug: "optiq-sfp-10g-lr",
    name: "Optiq SFP+ 10G LR modul",
    brand: "Optiq",
    category: "optika",
    price: 39.9,
    oldPrice: 46.9,
    rating: 4.9,
    reviewCount: 112,
    badges: ["-15%"],
    specs: ["1310 nm", "10 km", "LC duplex"],
    summary:
      "Single-mode SFP+ primopredajnik za 10G veze do 10 km. Kompatibilan sa većinom svičeva i rutera sa SFP+ portovima.",
    techSpecs: {
      "Tip": "SFP+ primopredajnik",
      "Vrsta vlakna": "Single-mode",
      "Brzina": "10 Gb/s",
      "Talasna dužina": "1310 nm",
      "Domet / dužina": "10 km",
      "Konektor": "LC duplex",
      "Plašt": "—",
    },
    visual: "sfp",
    status: "ACTIVE",
  },
  {
    slug: "cat6a-sftp-patch-kabl-2m",
    name: "Cat6A S/FTP patch kabl 2 m",
    brand: "Optiq",
    category: "kablovi",
    price: 6.5,
    rating: 4.6,
    reviewCount: 203,
    badges: [],
    specs: ["10G", "LSZH", "500 MHz"],
    summary:
      "Dvostruko oklopljen Cat6A patch kabl za 10G veze u reku. LSZH plašt, liveni konektori sa zaštitom jezička.",
    techSpecs: {
      "Kategorija": "Cat6A",
      "Oklop": "S/FTP",
      "Dužina": "2 m",
      "Brzina": "10 Gb/s",
      "Frekvencija": "500 MHz",
      "Plašt": "LSZH",
      "Konektor": "RJ45 – RJ45",
    },
    visual: "cable",
    status: "ACTIVE",
  },
  {
    slug: "shieldgate-f60-firewall",
    name: "ShieldGate F60 firewall",
    brand: "ShieldGate",
    category: "sigurnost",
    price: 649,
    rating: 4.8,
    reviewCount: 22,
    badges: ["Novo"],
    specs: ["IPS", "2.5G", "SD-WAN"],
    summary:
      "Firewall nove generacije za male i srednje mreže: IPS, VPN i SD-WAN u kompaktnom kućištu bez ventilatora.",
    techSpecs: {
      "Propusnost firewall-a": "5 Gb/s",
      "IPS propusnost": "1,4 Gb/s",
      "VPN propusnost": "1,1 Gb/s",
      "Portovi": "2× 2.5G + 4× 1G",
      "SD-WAN": "Da",
      "Hlađenje": "Pasivno",
    },
    visual: "firewall",
    status: "ACTIVE",
  },
  {
    slug: "corvex-agg-10g-svic",
    name: "Corvex AGG 10G agregacioni svič",
    brand: "Corvex",
    category: "svicevi",
    price: 899,
    rating: 4.9,
    reviewCount: 17,
    badges: ["10G"],
    specs: ["8× SFP+", "L3", "2× PSU"],
    summary:
      "L3 agregacioni svič sa osam 10G SFP+ portova i redundantnim napajanjem – okosnica mreže koja ne smije stati.",
    techSpecs: {
      "Tip": "Upravljivi L3",
      "Broj portova": "8",
      "Brzina portova": "10 Gb/s (SFP+)",
      "Uplink": "Svi portovi su 10G",
      "PoE budžet": "Nema",
      "Upravljanje": "Web, CLI, SNMP",
      "Hlađenje": "Ventilatori",
      "Montaža": "19″ rek, 1U",
      "Napajanje": "Interno, 2× PSU",
    },
    visual: "switch",
    status: "ACTIVE",
  },
  {
    slug: "linkwave-airbridge-5g",
    name: "Linkwave AirBridge 5 GHz link",
    brand: "Linkwave",
    category: "wifi",
    price: 149,
    rating: 4.7,
    reviewCount: 34,
    badges: ["Outdoor"],
    specs: ["5 GHz", "25 dBi", "IP66"],
    summary:
      "Usmjereni bežični link za povezivanje dva objekta na udaljenosti do 15 km. Kućište otporno na kišu i prašinu.",
    techSpecs: {
      "Tip uređaja": "Usmjereni bežični link",
      "Wi-Fi standard": "Wi-Fi 5 (802.11ac)",
      "Opsezi": "5 GHz",
      "Maks. brzina": "450 Mb/s",
      "Pojačanje antene": "25 dBi",
      "Napajanje": "Pasivni PoE 24 V",
      "Montaža": "Stub",
      "Zaštita": "IP66",
      "Mesh": "Ne",
    },
    visual: "antenna",
    status: "UNAVAILABLE",
  },
  {
    slug: "netora-rb5-gigabit-ruter",
    name: "Netora RB5 gigabitni ruter",
    brand: "Netora",
    category: "ruteri",
    price: 119,
    rating: 4.5,
    reviewCount: 36,
    badges: [],
    specs: ["5× 1G", "Dual-core", "VPN"],
    summary:
      "Kompaktan žični ruter sa pet gigabitnih portova, VPN serverom i naprednim pravilima za saobraćaj.",
    techSpecs: {
      "Wi-Fi standard": "Nema (žični ruter)",
      "Opsezi": "—",
      "Maks. brzina": "1 Gb/s",
      "WAN port": "1× 1G RJ45",
      "LAN portovi": "4× 1G RJ45",
      "Procesor": "Dual-core 880 MHz",
      "RAM": "256 MB",
      "VPN": "WireGuard, IPsec",
      "Dimenzije": "113 × 89 × 28 mm",
    },
    visual: "router",
    status: "ACTIVE",
  },
  {
    slug: "rackline-12u-zidni-orman",
    name: "RackLine 12U zidni rek orman",
    brand: "RackLine",
    category: "ormari",
    price: 229,
    rating: 4.6,
    reviewCount: 18,
    badges: [],
    specs: ["19″", "600 mm", "Staklena vrata"],
    summary:
      "Zidni 19-inčni orman dubine 600 mm sa staklenim vratima, bravom i pripremom za ventilatore.",
    techSpecs: {
      "Visina": "12U",
      "Širina": "600 mm",
      "Dubina": "600 mm",
      "Nosivost": "60 kg",
      "Vrata": "Staklena, sa bravom",
      "Montaža": "Zid",
    },
    visual: "rack",
    status: "ACTIVE",
  },
  {
    slug: "optiq-lc-lc-om4-patch-3m",
    name: "Optiq LC-LC OM4 patch kabl 3 m",
    brand: "Optiq",
    category: "optika",
    price: 12.9,
    rating: 4.7,
    reviewCount: 76,
    badges: [],
    specs: ["OM4", "Duplex", "LSZH"],
    summary: "Multimode OM4 duplex patch kabl za 10G/40G veze unutar reka i između ormana.",
    techSpecs: {
      "Tip": "Patch kabl",
      "Vrsta vlakna": "Multimode OM4",
      "Brzina": "do 40 Gb/s",
      "Talasna dužina": "850 nm",
      "Domet / dužina": "3 m",
      "Konektor": "LC–LC duplex",
      "Plašt": "LSZH",
    },
    visual: "cable",
    status: "ACTIVE",
  },
  {
    slug: "corvex-s8-lite-svic",
    name: "Corvex S8 Lite svič",
    brand: "Corvex",
    category: "svicevi",
    price: 59,
    rating: 4.4,
    reviewCount: 29,
    badges: [],
    specs: ["8× 1G", "Fanless", "Metal"],
    summary: "Tihi neupravljivi svič sa osam gigabitnih portova u metalnom kućištu – uključi i radi.",
    techSpecs: {
      "Tip": "Neupravljivi",
      "Broj portova": "8",
      "Brzina portova": "1 Gb/s",
      "Uplink": "Nema",
      "PoE budžet": "Nema",
      "Upravljanje": "Nema (uključi i radi)",
      "Hlađenje": "Pasivno",
      "Montaža": "Sto ili zid",
      "Napajanje": "Spoljni adapter 12 V",
    },
    visual: "switch",
    status: "ACTIVE",
  },
];

export function findProduct(slug: string | undefined) {
  return products.find((product) => product.slug === slug);
}

/** Proizvod istaknut na početnoj stranici. */
export const featuredProduct = products[0];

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
    cta: "Kupi odmah",
    to: "/products/netora-ax9000-wifi7-ruter",
    visual: "router",
  },
  {
    title: "Okosnica mreže bez uskog grla",
    text: "Upravljivi svičevi sa PoE+ napajanjem i 10G SFP+ uplinkom – za rek koji raste zajedno sa vašom firmom.",
    cta: "Pogledaj svič",
    to: "/products/corvex-s24-poe-svic",
    visual: "switch",
  },
  {
    title: "Signal u svakom uglu objekta",
    text: "Access pointi sa 6 GHz opsegom i mesh podrškom pokrivaju kancelarije, hale i domove bez mrtvih zona.",
    cta: "Istraži Wi-Fi",
    to: "/products/linkwave-u7-access-point",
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
  id: CategoryId;
  title: string;
  text: string;
  visual: DeviceKind;
};

/** Prve dvije pločice su velike, ostale male (kao u Figma mozaiku). */
export const categoryTiles: CategoryTile[] = [
  { id: "ruteri", title: "Ruteri", text: "Od kućnih do core rutera", visual: "router" },
  { id: "svicevi", title: "Svičevi", text: "PoE, 10G i agregacija", visual: "switch" },
  { id: "wifi", title: "Wi-Fi", text: "Access pointi i linkovi", visual: "ap" },
  { id: "optika", title: "Optika", text: "SFP moduli i patch kablovi", visual: "sfp" },
  { id: "kablovi", title: "Kablovi", text: "Cat6A, konektori, alat", visual: "cable" },
];

/** Tačke na crtežu rutera; x i y su procenti unutar crteža (4:3). */
export const featuredHotspots = [
  { x: 15.8, y: 21, title: "4 spoljne antene", text: "Usmjeravaju signal ka uređajima (beamforming)." },
  { x: 28.8, y: 75, title: "Statusne LED diode", text: "Na prvi pogled vidiš stanje svake veze." },
  { x: 77, y: 75, title: "10G WAN + 2.5G LAN", text: "Spreman za optički internet nove generacije." },
];

export const featuredPoints = [
  "Tri-band Wi-Fi 7 sa brzinama do 9 Gb/s",
  "10G WAN i četiri 2.5G LAN porta",
  "Do 200 istovremeno povezanih uređaja",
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
      "Zamijenili smo tri stara sviča jednim Corvex S24. Kamere i telefoni se napajaju preko PoE-a, a rek je konačno uredan.",
    name: "Miloš R.",
    role: "Sistem administrator",
    visual: "switch",
  },
  {
    quote:
      "AX9000 pokriva cijeli sprat bez pojačivača. Podešavanje je trajalo deset minuta, a video-pozivi više ne seckaju.",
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

export const productFeatures = [
  { icon: "wifi", label: "Wi-Fi 7 tri-band" },
  { icon: "bolt", label: "10G uplink" },
  { icon: "clock", label: "Brzo podešavanje" },
  { icon: "cpu", label: "Quad-core procesor" },
] as const;

export const purchasePerks = [
  { icon: "truck", label: "Besplatna dostava za narudžbe iznad 100 €." },
  { icon: "package", label: "Isporuka za 2–4 radna dana." },
  { icon: "shield", label: "Garancija 24 mjeseca." },
] as const;

export type Review = {
  name: string;
  rating: number;
  title: string;
  text: string;
  likes: number;
  dislikes: number;
};

export const reviews: Review[] = [
  {
    name: "Marko P.",
    rating: 5,
    title: "Izdržao kancelariju od 40 ljudi",
    text: "Postavili smo ga kao glavni ruter u open-space kancelariji. Tokom radnog dana je povezano oko 90 uređaja i nismo imali nijedan prekid. 10G port smo odmah vezali na optiku provajdera.",
    likes: 12,
    dislikes: 0,
  },
  {
    name: "Jelena S.",
    rating: 5,
    title: "Podešavanje gotovo za deset minuta",
    text: "Nisam mrežni stručnjak, ali čarobnjak u pregledaču vodi korak po korak. Odvojena mreža za goste i roditeljska kontrola podešene su iz prve.",
    likes: 8,
    dislikes: 1,
  },
  {
    name: "Nemanja K.",
    rating: 4,
    title: "Odličan domet, potrebno malo podešavanja",
    text: "Signal je jak i dva sprata iznad. Da bih dobio najbolje brzine na 6 GHz morao sam ručno izabrati kanal, ali nakon toga radi besprijekorno.",
    likes: 5,
    dislikes: 0,
  },
  {
    name: "Amra H.",
    rating: 5,
    title: "Prešla sa starog modela i vidi se razlika",
    text: "Prethodni ruter se gušio čim bi se uključili video-pozivi i prenos velikih fajlova. Sa AX9000 sve radi istovremeno, a ping je stabilan cijeli dan.",
    likes: 9,
    dislikes: 0,
  },
  {
    name: "Dragan V.",
    rating: 5,
    title: "Tačno kao u opisu, pa i više",
    text: "Paket je stigao za dva dana, uredno zapakovan. Svidjelo mi se što su svi portovi jasno označeni i što LED diode mogu da se ugase noću.",
    likes: 4,
    dislikes: 0,
  },
  {
    name: "Ivana M.",
    rating: 4,
    title: "Stabilan i tih",
    text: "Stoji na polici u dnevnoj sobi i ne čuje se. Aplikacija bi mogla biti preglednija, ali sam ruter radi bez greške već tri mjeseca.",
    likes: 3,
    dislikes: 1,
  },
  {
    name: "Stefan T.",
    rating: 5,
    title: "Vrijedi svaki euro",
    text: "Koristim ga uz dva access pointa u mesh režimu. Prelazak između njih se ne primijeti ni tokom poziva.",
    likes: 6,
    dislikes: 0,
  },
];

// ---------- Korpa i poređenje ----------

/** Narudžbe od ovog iznosa imaju besplatnu dostavu. */
export const FREE_SHIPPING_FROM = 100;
export const SHIPPING_PRICE = 6;
/** Najviše proizvoda koji se mogu porediti odjednom. */
export const COMPARE_LIMIT = 4;

// ---------- Navigacija i podnožje ----------

export const navLinks = [
  { label: "Proizvodi", to: "/#najprodavanije", menu: true },
  { label: "Kategorije", to: "/#kategorije", menu: false },
  { label: "Akcija", to: "/#akcija", menu: false },
  { label: "Utisci", to: "/#utisci", menu: false },
] as const;

export const footerColumns = [
  {
    title: "Brzi linkovi",
    links: ["Ruteri", "Svičevi", "Wi-Fi oprema", "Optika i SFP", "Kablovi i konektori", "Rek ormari"],
  },
  {
    title: "Informacije",
    links: ["Dostava i plaćanje", "Povrat i reklamacije", "Garancija", "Česta pitanja", "Uslovi korištenja"],
  },
  {
    title: "Kompanija",
    links: ["O nama", "Kontakt"],
  },
];
