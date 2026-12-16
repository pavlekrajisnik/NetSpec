# CLAUDE.md — NetSpec

> Diplomski rad: web prodavnica mrežne i telekomunikacione opreme sa **tehničkim filterima po kategoriji**, **poređenjem proizvoda**, kompletnim tokom kupovine i **admin panelom**.
> Projekat se radi strogo prema specifikaciji `NetSpec_Specifikacija_funkcionalnosti_1.pdf` (v1.0). Ovaj fajl sadrži sve bitno iz nje, pa PDF i cijeli kod ne treba ponovo prolaziti na početku svake sesije.
> ⚠️ **Dogovorena odstupanja od specifikacije** su u sekciji 3 („Odluke") i imaju prednost nad PDF-om: kupci nemaju naloge (prijava samo za admina) i projekat nema popuste.

**Jezik:** korisnik piše srpski (ijekavica) → odgovaraj na istom jeziku. Kod, entiteti, rute API-ja i enum vrijednosti su na engleskom; UI tekst i komentari u kodu na srpskom.

---

## 1. Način rada (OBAVEZNO svaki put)

Radimo **korak po korak** dok ne kompletiramo projekat:

1. Uzmi sljedeći zadatak prema redoslijedu — ne preskači faze bez dogovora.
2. Prije implementiranja napisi mi ukratko teze sta se radi, implementiraj zadatak (backend + frontend gdje treba), provjeri build (`npm run lint`). Ja cu izvrsavati migraciju rucno, i `npm run` i ostale buildove.
3. Nakon svakog završenog zadatka napravi **📌 PIN (Key Takeaways) i upisi ga u moj Notion.**.
4. Ažuriraj sekciju **„Trenutni status"** u ovom fajlu kada se završi neka funkcionalnost.

### Pravila za PIN

- Kratko i jasno — bez dugih lekcija. Samo ono što je **zaista važno**.
- Fokus: ključni **.NET koncepti**, komponente, arhitektura i kako funkcionalnost radi, ali kao da tek ucim.
- Posebno izdvoji ono što može doći kao **pitanje na .NET intervjuu** (npr. oznaka 🎯 Intervju).
- Vizuelno organizovano: kratki naslovi, ikonice, **istaknuti pojmovi**, mali primjeri koda gdje imaju smisla.
- Za važnu komponentu/koncept: ukratko **čemu služi i zašto smo ga koristili**.
- Ne objašnjavaj svaki red koda — samo ono što vrijedi naučiti i kasnije ponoviti.

**Cilj:** kroz izradu diplomskog korisnik uči .NET, razumije arhitekturu aplikacije i priprema se za tehnički intervju.

Primjer forme PIN-a:

```md
## 📌 PIN — <naziv zadatka>
### 🧱 Arhitektura
- **Controller → DbContext → MySQL** ...
### ⚙️ Ključni koncept: Transakcija u EF Core
`await using var tx = await db.Database.BeginTransactionAsync();` ...
### 🎯 Intervju
- *Šta je razlika između AddScoped / AddTransient / AddSingleton?* → ...
### ➡️ Sljedeće: <sljedeći zadatak>
```

---

## 2. Stack i struktura

| Dio | Tehnologija |
|---|---|
| Backend | ASP.NET Core Web API, **.NET 10**, controllers, EF Core + **MySQL** (`MySql.EntityFrameworkCore`), JWT Bearer auth, `PasswordHasher<User>`, OpenAPI + Scalar |
| Frontend | React 19 + TypeScript, Vite 8, Tailwind v4, React Router 8 (`react-router`, ne `react-router-dom`), react-hook-form + zod, ApexCharts |
| Admin UI | **TailAdmin** template (rute pod `/admin`) |
| Shop UI | sopstveni `ShopLayout` + `components/shop/*` |

```
netSpec/
├── NetSpec.slnx
├── backend/NetSpec.Api/
│   ├── Program.cs              # DI, JWT, OpenAPI/Scalar, seed u Development, static files
│   ├── Controllers/            # Auth, Account, Catalog (javni shop), Cart, Categories, Manufacturers,
│   │                           # SpecificationDefinitions, Products, ProductImages (admin)
│   ├── Entities/               # User, Category, Manufacturer, Product, ProductImage,
│   │                           # SpecificationDefinition, ProductSpecValue + enumi (Role, ProductStatus, SpecDataType)
│   ├── Dtos/{Auth,Account,Catalog,Shop,Cart,Common}/   # Request/Response DTO-ovi, PagedResponse
│   ├── Data/AppDbContext.cs, DataSeeder.cs, Seed/seed-data.json   # Prilog B
│   ├── Services/               # TokenService, JwtOptions, ImageStorage, CartPricing (static pravila obračuna)
│   ├── Extensions/             # ClaimsPrincipalExtensions, SlugExtensions
│   ├── Migrations/
│   └── wwwroot/uploads/        # slike proizvoda (/uploads/products/...)
└── frontend/
    ├── AGENTS.md               # pravila TailAdmin template-a (routing, struktura) — pročitaj prije admin izmjena
    ├── vite.config.ts          # proxy /api i /uploads → http://localhost:5120
    └── src/
        ├── App.tsx             # JEDINI registar ruta
        ├── lib/api.ts          # API klijent, tokenStorage (JWT u localStorage), ApiError sa fieldErrors
        ├── lib/catalog-api.ts, cart-api.ts (ključ korpe + X-Cart-Token), catalog.ts, spec.ts, format.ts, images.ts
        ├── contexts/auth-context.tsx
        ├── components/shop/    # shop UI, shop-ui-provider (korpa sa servera; wishlist/compare u localStorage)
        ├── pages/shop/{home,catalog,product,compare,cart,wishlist,profile}
        └── pages/main/{categories,category-attributes,manufacturers,products,dashboard,profile,...}
```

**Konvencije backenda**
- Kontroleri direktno koriste `AppDbContext` (nema repository sloja) + DTO-ovi; servisi samo za izdvojenu logiku (token, slike).
- `[Authorize(Roles = "ADMIN")]` na admin kontrolerima, čitanje gdje treba `[AllowAnonymous]`. JWT claim za ulogu je `"role"`, `NameClaimType = sub`.
- Tajne (connection string, `Jwt:Key`) su u **user-secrets**, ne u `appsettings.json`.
- Nova promjena modela → nova EF migracija (`dotnet ef migrations add <Naziv>`).
- Komentari u kodu kratki, na srpskom.

**Pokretanje**
- Backend: `cd backend/NetSpec.Api && dotnet run` (http://localhost:5120, Scalar na `/scalar`)
- Frontend: `cd frontend && npm run dev`

**Shop rute u frontendu** (odstupaju od spec. sitemap-a): `/`, `/proizvodi`, `/kategorija/:categorySlug`, `/products/:slug`, `/compare`, `/cart` (javna, bez prijave), `/wishlist`, `/profil`, `/login`, `/register` (`/profil` i `/register` su za kupce i uklanjaju se — vidi Odluke). Admin: `/admin`, `/admin/categories`, `/admin/categories/:categoryId/attributes`, `/admin/manufacturers`, `/admin/products`, `/admin/products/new`, `/admin/products/:productId`.

---

## 3. Trenutni status (ažurirano 2026-12-16)

✅ **Gotovo (faze 1–3 uglavnom završene)**
- Auth: registracija, prijava, JWT, zaštita ruta (`ProtectedRoute`, `requireAdmin`) — K-01, K-02
- Profil i promjena lozinke — K-04
- Admin: kategorije (A-03), proizvođači (A-04), definicije atributa (A-05), proizvodi sa dinamičkim poljima specifikacija i upload slika (A-02), brza promjena statusa (`PATCH /api/products/{id}/status`, A-06)
- Shop: početna (K-05), katalog + pretraga/sortiranje/paginacija (K-06), dinamički tehnički filteri (K-07), detalji proizvoda (K-08), poređenje (K-09)
- **Korpa u bazi bez prijave (K-10):** `CartItem` vezan za anonimni `CartToken` (GUID iz pregledača, zaglavlje `X-Cart-Token`), `CartController` (`[AllowAnonymous]`, `/api/cart`, stavke po `productId`), `Services/CartPricing` (max 10 kom, dostava 5 €, besplatno ≥100 €). Frontend: `lib/cart-api.ts` pravi ključ (`crypto.randomUUID()`, localStorage `netspec_cart_token`), `ShopUiProvider` čita korpu sa servera (red čekanja + optimistični prikaz), `/cart` je javna ruta
- Seed početnih podataka (Prilog B)

⚠️ **Djelimično**
- Lista želja i poređenje su u **localStorage** (wishlist u bazi = K-16).
- Admin dashboard (A-01) i korisnici (A-09) su još **TailAdmin demo**.

- Registracija, prijava i profil **kupca** (K-01, K-02, K-04) još postoje u kodu, iako po odluci ispod kupci nemaju naloge — treba ih ukloniti (vidi „Posljedice").

❌ **Nije započeto**
- **Faza 4:** checkout za goste (K-11), `Order`/`OrderItem`, simulirano plaćanje (K-12), praćenje narudžbe (K-13), admin narudžbe i statusni tok (A-08)
- Faza 5: A-09 (samo admin nalozi), A-01 (pravi podaci)
- Faza 6 (SHOULD): A-12 izvještaji, K-14; K-15/A-10 i K-16 — otvoreno (vidi „Posljedice")

➡️ **Sljedeći korak:** Faza 4 — `Order`/`OrderItem` entiteti + checkout za goste u jednoj transakciji (K-11) sa simuliranim plaćanjem (K-12).

### Odluke (imaju prednost nad specifikacijom)

🚫 **2026-12-01 — projekat NEMA popuste.** A-11, `Discount`, `Product.discount_id`, `discount_total` i `discount_percent` se ne implementiraju; efektivna cijena = `Product.Price`.

👤 **2026-12-01 — kupci NEMAJU naloge.** Prodavnica radi potpuno bez prijave; prijavu ima **samo admin** (za `/admin`). Specifikacija (pogl. 3 i K-10) je tražila da se gost prijavi prije kupovine — to više ne važi.
- Korpa je u bazi, vezana za anonimni ključ pregledača (`X-Cart-Token`), ne za korisnika. Ključ je nasumičan GUID, pa se tuđa korpa ne može pogoditi.
- Uloga USER se više ne koristi za kupce; `User` tabela praktično sadrži samo administratore.

**Posljedice (urediti kad dođemo do tih zadataka):**
- **K-01/K-02/K-04/K-03:** ukloniti registraciju, prijavu i profil kupca (`/register`, `/profil`, `AccountController` za kupce, link „Prijava" u shop zaglavlju). `/login` ostaje samo za admina. K-03 otpada.
- **K-11:** checkout traži kontakt podatke kupca (ime, prezime, email, telefon, adresa) i kopira ih u `Order`; `Order` nema `user_id`. Poslije uspješne narudžbe korpa tog ključa se prazni.
- **K-13:** nema „Moje narudžbe"; narudžba se prati preko **broja narudžbe + emaila**.
- **K-14:** otkazivanje PENDING narudžbe ide preko iste provjere (broj + email).
- **K-15/A-10 recenzije i K-16 wishlist u bazi:** ❓ otvoreno — dogovoriti da li otpadaju ili se prilagođavaju (wishlist može ostati u localStorage).
- **A-01:** KPI „USER korisnici" više nema smisla — dogovoriti zamjenu. **A-09:** upravljanje samo admin nalozima.

---

## 4. Sažetak specifikacije

### Uloge (prilagođeno odluci „kupci nemaju naloge")
- **Kupac / gost** (bez naloga): katalog, filteri, detalji, poređenje, **korpa, checkout, praćenje narudžbe (broj + email)**. Nema prijave ni registracije.
- **ADMIN**: jedini nalog sa prijavom; pristup `/admin`. (`User.role` enum još ima USER/ADMIN, ali kupci se ne registruju.)
- Server uvijek provjerava ulogu. `/admin` bez prijave → login; bez uloge → 403. Tuđi resurs → **404** (korpa: drugi `X-Cart-Token` = druga korpa). Deaktiviran nalog gubi sva prava (provjera na svakom zaštićenom zahtjevu).

### Korisnički zahtjevi (K)
| Oznaka | Funkcionalnost | Prioritet |
|---|---|---|
| ~~K-01~~ | ~~Registracija kupca~~ — **otpada** (kupci nemaju naloge); kod postoji i treba ga ukloniti | — |
| K-02 | Prijava/odjava — **samo admin**; generička poruka greške; admin → `/admin` | MUST |
| ~~K-03~~ | ~~Zaboravljena lozinka~~ — **otpada** | — |
| ~~K-04~~ | ~~Profil kupca~~ — **otpada**; kod postoji i treba ga ukloniti | — |
| K-05 | Početna: kategorije, istaknuti (8), najprodavaniji (8), novo (8), proizvođači | MUST |
| K-06 | Katalog, pretraga (≥2 znaka: naziv, SKU, proizvođač), sortiranje, paginacija 12/24/48 (default 24), sve u URL-u | MUST |
| K-07 | Zajednički filteri + tehnički (`is_filterable`) kad je izabrana jedna kategorija; AND između filtera, OR unutar ENUM-a; URL prefiks `s.` | MUST |
| K-08 | Detalji: galerija, SKU, ključne spec. (`is_key`, max 3), cijena, dostupnost, tabela spec. po `group_name` | MUST |
| K-09 | Poređenje max 4 proizvoda **iste kategorije**, localStorage, `is_comparable`, „Prikaži samo razlike" | MUST |
| K-10 | Korpa u bazi (`CartItem` po `X-Cart-Token`, **bez prijave**), količina 1–10, cijene nisu zaključane, provjera dostupnosti, dostava 5 € (besplatno ≥100 €) | MUST |
| K-11 | Checkout za goste (3 koraka, **kontakt podaci kupca u formi**) → **jedna transakcija**: validacija, provjera statusa, plaćanje, `Order` (PENDING, `NS-000123`), `OrderItem` (zamrznute cijene), pražnjenje korpe | MUST |
| K-12 | Plaćanje: `CASH_ON_DELIVERY` (UNPAID→PAID na DELIVERED) ili `CARD_SIMULATED` (Luhn, istek, CVV; `4000 0000 0000 0002` uvijek odbijen; čuva se samo `card_last4`) | MUST |
| K-13 | Praćenje narudžbe preko **broja narudžbe + emaila** (umjesto `/account/orders`), detalji sa statusnom trakom | MUST |
| K-14 | Kupac otkazuje samo PENDING (provjera broj + email); kartica → REFUNDED | SHOULD |
| K-15 | Recenzije — ❓ **otvoreno** (spec. traži nalog sa DELIVERED narudžbom) | SHOULD |
| K-16 | Wishlist u bazi — ❓ **otvoreno** (bez naloga može ostati u localStorage) | SHOULD |

### Admin zahtjevi (A)
| Oznaka | Funkcionalnost | Prioritet |
|---|---|---|
| A-01 | Dashboard: 6 KPI (aktivni proizvodi, USER korisnici, ukupno narudžbi, vrijednost prodaje bez CANCELLED, PENDING, UNAVAILABLE), donut po statusu, bar prodaja po kategorijama, tabele najnovijih 10 narudžbi / nedostupnih / top 5 | MUST |
| A-02 | Proizvodi: lista (paginacija 20), forma (naziv 3–150, slug, SKU jedinstven, cijena >0), dinamička polja, slike (JPG/PNG/WebP ≤2 MB); brisanje samo ako nije u narudžbi, inače ARCHIVED | MUST |
| A-03 | Kategorije (jednonivoske), brisanje samo bez proizvoda | MUST |
| A-04 | Proizvođači, brisanje samo bez proizvoda | MUST |
| A-05 | Definicije atributa (`/admin/categories/:id/attributes`); kod/tip nepromjenljivi kad postoje vrijednosti; ENUM opcija u upotrebi se ne briše; max 3 `is_key`; TEXT ne može biti filter | MUST |
| A-06 | Dostupnost: brzi toggle ACTIVE ↔ UNAVAILABLE (nema količine na stanju) | MUST |
| A-08 | Narudžbe: lista (20), detalji, dozvoljeni prelazi statusa (server provjerava), narudžbe se ne brišu | MUST |
| A-09 | Korisnici: lista, profil `/admin/users/:id`, deaktivacija, USER↔ADMIN; admin ne može sebe deaktivirati/skinuti ADMIN; uvijek ≥1 aktivan admin | MUST |
| A-10 | Moderacija recenzija (`is_visible`), tab prosječnih ocjena | SHOULD |
| ~~A-11~~ | ~~Popusti~~ — **izbačeno iz projekta** | — |
| A-12 | `/admin/reports`: 6 izvještaja (prodaja po proizvodima/kategorijama, top 10, nedostupni, vrijednost narudžbi, po statusu) | SHOULD |

### Statusni tok narudžbe (A-08, BR-19)
```
PENDING   → CONFIRMED | CANCELLED     (otkaz + kartica → payment REFUNDED)
CONFIRMED → PROCESSING | CANCELLED
PROCESSING→ SHIPPED
SHIPPED   → DELIVERED                 (pouzeće → payment PAID)
DELIVERED, CANCELLED = završni
```
Kupac otkazuje samo PENDING; admin i PENDING i CONFIRMED.

### Model podataka (14 entiteta; ✅ = postoji u kodu)
- ✅ `User` (role USER/ADMIN, is_active, adresa u kolonama) — praktično samo admin nalozi
- ✅ `Category`, ✅ `Manufacturer`, ✅ `Product` (status ACTIVE/UNAVAILABLE/ARCHIVED, is_featured), ✅ `ProductImage` (is_primary, sort_order)
- ✅ `SpecificationDefinition` (code jedinstven po kategoriji, data_type NUMBER/TEXT/BOOLEAN/ENUM, unit, options JSON, group_name, is_required/is_filterable/is_comparable/is_key, sort_order)
- ✅ `ProductSpecValue` (value_number DECIMAL(12,3) / value_text / value_boolean; jedinstveno (product_id, definition_id))
- ✅ `CartItem` (cart_token VARCHAR(36), product_id; (cart_token, product_id) jedinstveno; quantity 1–10) — MUST
- ❌ `Order` (order_number, status, payment_method, payment_status, card_last4, **bez user_id** — kopija kupca: ime, prezime, email, telefon, adresa; note ≤500, subtotal, shipping_cost, total = subtotal + shipping) — MUST
- ❌ `OrderItem` (product_name, product_sku, unit_price, quantity, line_total) — MUST
- ❌ `Review`, `WishlistItem`, `PasswordResetToken` — SHOULD (`Discount` izbačen)

Pravila: novac `DECIMAL(10,2)`, slug jedinstven (mala slova, cifre, crtice), `created_at`/`updated_at` na izmjenjivim entitetima.
**Izvedene vrijednosti (ne čuvaju se):** prosječna ocjena (samo vidljive), prodata količina (narudžbe ≠ CANCELLED), pravo na recenziju.

### Ključna poslovna pravila (Prilog A — izbor)
- BR-05 ARCHIVED nije vidljiv u prodavnici → 404. BR-06 kupuje se samo ACTIVE.
- BR-07 proizvod u narudžbi se ne briše trajno. BR-08 kategorija/proizvođač se brišu samo bez proizvoda.
- BR-14 cijena se zamrzava tek u `OrderItem`. BR-18 kreiranje narudžbe = jedna transakcija.
- BR-22 podaci kartice se ne čuvaju (samo zadnje 4 cifre). BR-23 narudžbe se ne brišu.

### UX/UI smjernice (pogl. 10)
- Boje: grafit `#121A26`, površina `#F3F5F8`, tirkiz `#0E8C8C` (primarno), zelena `#1F9254` (na stanju), jantar `#E3A21A` (upozorenje), crvena `#C43D3D` (greška/otkazano). Statusne boje samo za stanje, uvijek uz tekst/ikonu.
- Fontovi: IBM Plex Sans (UI), **IBM Plex Mono** za SKU, spec. vrijednosti, brojeve narudžbi, numeričke kolone.
- Kartica proizvoda: slika 4:3, proizvođač (mono, verzal), naziv (2 reda), **čipovi `is_key`**, cijena, LED dostupnosti, „Dodaj u korpu" + „Uporedi".
- Admin tabele: red ≈44px, statusi kao bedževi, destruktivne akcije uvijek sa potvrdom koja imenuje objekat, prazna stanja sa akcijom, skeleton pri učitavanju, toast za uspjeh.

---

## 5. Van obima (ne predlagati)
Rezervacije/termini/vremenski ograničene akcije, stvarni payment gateway, kuponi/promo kodovi, kurirske integracije, B2B cjenovnici, više adresa/social login, više valuta/jezika, povrat robe. NICE (N-01…N-11) samo ako se sve MUST/SHOULD završi.

---

## 6. Redoslijed implementacije (spec. 9.5)

| Faza | Sadržaj | Status |
|---|---|---|
| 1 | Osnova i autentifikacija: User, K-01, K-02, K-04, zaštita ruta | ✅ (K-01/K-04 za kupce se uklanjaju) |
| 2 | Katalog u adminu: A-03, A-04, A-05, A-02 (dinamička polja + slika), seed | ✅ |
| 3 | Prodavnica: K-06, K-07, K-08, K-09, K-05 | ✅ (uglavnom) |
| 4 | **Kupovina: K-10, K-11, K-12, K-13, A-06, A-08 (transakcija narudžbe)** | ⏳ sljedeće |
| 5 | Administracija i statistika: A-09, A-01 | ❌ |
| 6 | SHOULD: A-12 → K-14; K-15/A-10 i K-16 otvoreno; K-03 otpada | ❌ |
| 7 | Završna obrada: responzivnost, prazna/greška stanja, testiranje tokova, dokumentacija | ❌ |

Kod predlaganja sljedećih koraka uvijek prati ovaj redoslijed.
