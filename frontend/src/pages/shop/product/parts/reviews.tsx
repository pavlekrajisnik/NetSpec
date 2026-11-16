import { Reveal } from "@/components/shop/motion/reveal";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { ShopSection } from "@/components/shop/ui/section";
import { SectionHeading } from "@/components/shop/ui/section-heading";
import { Stars } from "@/components/shop/ui/stars";
import { type Product, type Review, reviews } from "@/data/shop";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/utils";
import { type CSSProperties, useRef, useState } from "react";

const INITIAL_COUNT = 5;

type ReviewsProps = {
  product: Product;
};

/** Recenzije kupaca (Figma: Reviews). */
export function Reviews({ product }: ReviewsProps) {
  const { notify } = useShopUi();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? reviews : reviews.slice(0, INITIAL_COUNT);

  const metersRef = useRef<HTMLUListElement>(null);
  const metersInView = useInView(metersRef);
  // koliko recenzija ima koju ocjenu (5★, 4★ …) – za trake raspodjele
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    share: reviews.filter((review) => review.rating === stars).length / reviews.length,
  }));

  return (
    <ShopSection id="recenzije" className="flex flex-col gap-10 lg:gap-12">
      <div className="flex flex-col gap-6">
        <SectionHeading
          title="Recenzije kupaca"
          action={
            <button
              type="button"
              onClick={() => notify("Hvala na interesovanju!", "Pisanje recenzija stiže u narednoj fazi.")}
              className="ns-link text-base leading-6 font-semibold tracking-[0.024em] text-biscay"
            >
              Napišite recenziju
              <Icon name="arrow-up-right" size={20} className="ns-link-arrow" />
            </button>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-6">
          <Reveal className="flex items-center gap-4">
            <span className="ns-display text-[40px] leading-none">
              {product.rating.toLocaleString("de-DE", { minimumFractionDigits: 1 })}
            </span>
            <Stars value={product.rating} />
            <span className="text-lg tracking-[0.03em] text-shop-body">{product.reviewCount} recenzija</span>
          </Reveal>

          <ul ref={metersRef} className={cn("flex w-full max-w-[420px] flex-col gap-2", metersInView && "is-in")} aria-label="Raspodjela ocjena">
            {distribution.map((row, i) => (
              <li key={row.stars} className="flex items-center gap-3 text-sm text-shop-body">
                <span className="w-7 tabular-nums">{row.stars} ★</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-shop-line">
                  <span
                    className="ns-meter block h-full rounded-full bg-persimmon"
                    style={{ "--value": row.share, "--i": i } as CSSProperties}
                  />
                </span>
                <span className="w-9 text-right tabular-nums">{Math.round(row.share * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col items-center gap-10">
        <ul className="flex w-full flex-col">
          {visible.map((review, i) => (
            <Reveal
              as="li"
              key={review.name}
              index={i >= INITIAL_COUNT ? i - INITIAL_COUNT : 0}
              className="border-b border-shop-line py-8 first:pt-0"
            >
              <ReviewItem review={review} />
            </Reveal>
          ))}
        </ul>

        {!expanded && reviews.length > INITIAL_COUNT && (
          <ShopButton variant="secondary" onClick={() => setExpanded(true)} className="w-[206px]">
            Učitaj još
          </ShopButton>
        )}
      </div>
    </ShopSection>
  );
}

function ReviewItem({ review }: { review: Review }) {
  // null = korisnik još nije glasao
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const { notify } = useShopUi();

  const likes = review.likes + (vote === "up" ? 1 : 0);
  const dislikes = review.dislikes + (vote === "down" ? 1 : 0);

  return (
    <article className="flex flex-col gap-8">
      <header className="flex items-center gap-4">
        <span className="grid size-[45px] shrink-0 place-items-center overflow-hidden rounded-full bg-biscay/10 text-biscay">
          <Icon name="user" size={26} />
        </span>
        <span className="flex flex-col gap-1.5">
          <span className="text-base leading-none font-semibold tracking-[0.03em] text-shop-ink">{review.name}</span>
          <Stars value={review.rating} size={12} className="[&_span]:gap-0.5" />
        </span>
      </header>

      <div className="flex flex-col gap-3 lg:pl-[60px]">
        <h3 className="ns-display text-[28px] leading-[1.2] tracking-[0.02em]">{review.title}</h3>
        <p className="ns-body">{review.text}</p>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 text-base tracking-[0.03em] text-shop-body">
        <button
          type="button"
          onClick={() => notify("Link je kopiran", "Podijelite recenziju sa kolegama.")}
          className="ns-link ns-link-hidden gap-2 font-semibold text-biscay"
        >
          <Icon name="share" size={20} />
          Podijeli
        </button>

        <div className="flex items-center gap-6">
          <span className="max-sm:sr-only">Da li je recenzija bila korisna?</span>
          <div className="flex gap-4">
            <VoteButton label="Korisna" icon="thumb-up" count={likes} active={vote === "up"} onClick={() => setVote(vote === "up" ? null : "up")} />
            <VoteButton label="Nije korisna" icon="thumb-down" count={dislikes} active={vote === "down"} onClick={() => setVote(vote === "down" ? null : "down")} />
          </div>
        </div>
      </footer>
    </article>
  );
}

type VoteButtonProps = {
  label: string;
  icon: "thumb-up" | "thumb-down";
  count: number;
  active: boolean;
  onClick: () => void;
};

function VoteButton({ label, icon, count, active, onClick }: VoteButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${label} (${count})`}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 transition-colors duration-300 hover:text-biscay",
        active && "text-biscay-800",
      )}
    >
      <Icon key={String(active)} name={icon} className={cn(active && "ns-pop fill-biscay-800/15")} />
      <span key={count} className="ns-tick tabular-nums">
        {count}
      </span>
    </button>
  );
}
