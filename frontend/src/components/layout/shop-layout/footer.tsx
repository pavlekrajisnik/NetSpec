import { Reveal } from "@/components/shop/motion/reveal";
import { ShopButton } from "@/components/shop/ui/button";
import { Icon } from "@/components/shop/ui/icon";
import { useShopUi } from "@/components/shop/shop-ui-context";
import { footerColumns } from "@/data/site";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/utils";
import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { Link } from "react-router";

const socials = [
  { icon: "facebook", label: "Facebook" },
  { icon: "linkedin", label: "LinkedIn" },
  { icon: "instagram", label: "Instagram" },
] as const;

const payments = ["Kartica", "Pouzeće", "Virman"];

export function ShopFooter() {
  const { notify } = useShopUi();
  const [email, setEmail] = useState("");
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const wordmarkInView = useInView(wordmarkRef, { threshold: 0.4 });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    notify("Hvala na prijavi!", "Novosti stižu na vašu e-mail adresu.");
    setEmail("");
  }

  return (
    <footer className="mt-16 bg-biscay text-snow lg:mt-[120px]">
      <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-10 md:px-10 lg:pt-20 lg:pb-14 xl:px-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          {/* Kolone linkova */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:gap-x-[105px]">
            {footerColumns.map((column, i) => (
              <Reveal key={column.title} index={i}>
                <h2 className="text-lg leading-[26px] font-semibold tracking-[0.02em]">
                  {column.title}
                </h2>
                <ul className="mt-6 flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="ns-link ns-link-hidden text-base leading-6 tracking-[0.03em] text-white/75 transition-colors hover:text-aqua"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          {/* Newsletter + društvene mreže */}
          <Reveal
            index={3}
            className="flex w-full flex-col gap-10 lg:w-[313px] lg:justify-between"
          >
            <div className="flex flex-col gap-5">
              <h2 className="text-xl leading-[26px] font-semibold tracking-[0.02em]">
                Budite u toku – prijavite se na naše sedmične novosti
              </h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <label className="sr-only" htmlFor="newsletter-email">
                  Vaš e-mail
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Vaš e-mail"
                  className="h-10 rounded-full border border-white/40 bg-transparent px-6 text-sm tracking-[0.03em] text-snow transition-colors placeholder:text-white/60 focus:border-aqua focus:ring-0 focus:outline-none"
                />
                <ShopButton type="submit" block className="h-[42px]">
                  Prijavi se
                </ShopButton>
              </form>
            </div>

            <ul className="flex gap-6 lg:justify-end">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href="#"
                    aria-label={social.label}
                    onClick={(event) => event.preventDefault()}
                    className="block transition-[transform,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:text-aqua"
                  >
                    <Icon name={social.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Veliki natpis: slova izranjaju kad doskrolaš do dna */}
        <div
          ref={wordmarkRef}
          aria-hidden="true"
          className={cn(
            "ns-wordmark ns-display mt-14 flex justify-between overflow-hidden text-[clamp(64px,16.5vw,238px)] leading-[0.78] text-snow lg:mt-[88px]",
            wordmarkInView && "is-in",
          )}
        >
          {"NETSPEC".split("").map((letter, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-5 text-sm tracking-[0.03em] text-white/70 lg:mt-14 lg:flex-row lg:justify-between">
          <p className="lg:w-[294px]">Mrežna i telekomunikaciona oprema</p>
          <p className="flex gap-8">
            <span>© 2026 NetSpec</span>
            <span>Sva prava zadržana</span>
          </p>
          <ul
            className="flex gap-4 lg:w-[294px] lg:justify-end"
            aria-label="Načini plaćanja"
          >
            {payments.map((payment) => (
              <li
                key={payment}
                className="grid h-7 place-items-center rounded-[5px] bg-snow px-2.5 text-[11px] font-bold tracking-[0.06em] text-biscay uppercase"
              >
                {payment}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
