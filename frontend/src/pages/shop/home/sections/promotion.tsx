import { Marquee } from "@/components/shop/motion/marquee";
import { Parallax } from "@/components/shop/motion/parallax";
import { Reveal } from "@/components/shop/motion/reveal";
import { SplitText } from "@/components/shop/motion/split-text";
import { ShopButton } from "@/components/shop/ui/button";
import { ShopSection } from "@/components/shop/ui/section";
import { DeviceVisual } from "@/components/shop/visuals/device-visual";
import { cn } from "@/utils";

type RibbonProps = {
  text: string;
  tone: "blue" | "white";
  reverse?: boolean;
  className?: string;
};

/** Kosa traka sa tekstom koji klizi (Figma: "Summer Edition" trake). */
function Ribbon({ text, tone, reverse, className }: RibbonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute left-[-10%] w-[120%] py-2.5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] lg:py-3.5",
        tone === "blue" ? "bg-biscay-800 text-snow" : "bg-snow text-biscay",
        className,
      )}
    >
      <Marquee duration={28} reverse={reverse}>
        <span className="flex items-center">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="ns-display flex items-center gap-6 pr-6 text-2xl leading-none tracking-[0.04em] text-current lg:text-[32px]">
              {text}
              <span className="size-2 rounded-full bg-aqua ring-1 ring-current" />
            </span>
          ))}
        </span>
      </Marquee>
    </div>
  );
}

/** Veliki promotivni baner (Figma: Promotion). */
export function Promotion() {
  return (
    <ShopSection id="akcija">
      <Reveal variant="clip">
        <div className="relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden rounded-xl bg-biscay lg:h-[723px]">
        {/* pozadina: rek i svič, kreću se sporije od stranice */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(140deg,#0c1d49_0%,#123c96_55%,#1c559d_100%)]">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1.5px)] bg-[length:26px_26px]" />
          <Parallax distance={70} className="absolute inset-y-[-8%] right-[-4%] w-[52%] max-lg:top-[8%] max-lg:right-[-20%] max-lg:h-[40%] max-lg:w-[115%]">
            <DeviceVisual kind="rack" className="absolute top-0 right-[4%] h-full w-[62%] opacity-95" />
            <DeviceVisual kind="switch" className="ns-float absolute bottom-[8%] left-[4%] w-[62%] drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]" />
          </Parallax>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,29,73,0.9)_0%,rgba(12,29,73,0.35)_55%,rgba(12,29,73,0)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(12,29,73,0)_25%,rgba(12,29,73,0.97)_55%)]" />
        </div>

        <Ribbon text="NetSpec dani" tone="blue" className="top-[5%] -rotate-[5deg] lg:top-[11%]" />
        <Ribbon text="-20% na svičeve i optiku" tone="white" reverse className="top-[9%] rotate-[4deg] lg:top-[17%]" />

        <div className="flex max-w-[646px] flex-col items-start gap-4 p-5 pb-8 lg:pb-[84px] lg:pl-[111px]">
          <SplitText text="Nadogradite rek prije kraja godine" className="ns-display ns-h2 text-snow" />
          <Reveal as="p" delay={150} className="ns-body text-white/80">
            Do 31. decembra svi upravljivi svičevi, SFP+ moduli i optički patch kablovi su 20% povoljniji. Količine nisu ograničene – cijena jeste.
          </Reveal>
          <Reveal delay={300} className="mt-4 max-lg:w-full lg:mt-6">
            <ShopButton to="/products/corvex-s24-poe-svic" size="lg" className="max-lg:w-full">
              Pogledaj ponudu
            </ShopButton>
          </Reveal>
        </div>
        </div>
      </Reveal>
    </ShopSection>
  );
}
