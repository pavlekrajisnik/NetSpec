import { Reveal } from "@/components/shop/motion/reveal";
import { AccordionItem } from "@/components/shop/ui/accordion";
import { Icon } from "@/components/shop/ui/icon";
import { VisualFrame } from "@/components/shop/visuals/visual-frame";
import { type Product, categoryLabels, categorySpecKeys, featuredPoints } from "@/data/shop";

type ProductInfoProps = {
  product: Product;
};

/** Harmonika ispod galerije (Figma: Product Info): opis, tehničke specifikacije, dostava. */
export function ProductInfo({ product }: ProductInfoProps) {
  return (
    <Reveal className="mt-12 rounded-xl bg-shop-card lg:mt-20">
      <AccordionItem title="Opis proizvoda" defaultOpen>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <p className="ns-body">{product.summary}</p>
            <p className="ns-body">
              Kućište je projektovano za neprekidan rad: pasivno hlađenje, kvalitetni kondenzatori i napajanje sa zaštitom od prenapona. Podešavanje se radi iz pregledača ili mobilne aplikacije, a napredni korisnici imaju na raspolaganju VLAN-ove, QoS pravila i VPN.
            </p>
            <ul className="flex flex-col gap-3">
              {[...product.specs, ...featuredPoints.slice(2)].map((point) => (
                <li key={point} className="flex items-center gap-3 text-base tracking-[0.03em] text-shop-ink">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-biscay text-aqua">
                    <Icon name="check" size={14} strokeWidth={2.6} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <VisualFrame kind={product.visual} tint="ice" className="aspect-[3/2] rounded-xl lg:aspect-auto lg:min-h-[420px]" mediaClassName="p-8" />
        </div>
      </AccordionItem>

      <AccordionItem title="Tehničke specifikacije">
        {/* redovi dolaze iz samog proizvoda (product.techSpecs), redoslijed iz njegove kategorije */}
        <h4 className="mb-3 text-xs font-semibold tracking-[0.15em] text-biscay-800 uppercase">
          {categoryLabels[product.category]} · {product.brand}
        </h4>
        <dl className="grid gap-x-16 lg:grid-cols-2">
          {categorySpecKeys[product.category].map((name) => (
            <div key={name} className="flex justify-between gap-6 border-b border-shop-line py-3 text-[15px] tracking-[0.02em]">
              <dt className="text-shop-body">{name}</dt>
              <dd className="text-right font-semibold text-shop-ink">{product.techSpecs[name] ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </AccordionItem>

      <AccordionItem title="Dostava i povrat">
        <p className="ns-body max-w-[820px]">
          Narudžbe primljene radnim danom do 14 h šaljemo isti dan. Dostava je besplatna za narudžbe iznad 100 €, a za ostale se obračunava prema cjenovniku kurirske službe. Ako oprema ne odgovara, možete je vratiti u roku od 14 dana u originalnom pakovanju.
        </p>
      </AccordionItem>
    </Reveal>
  );
}
