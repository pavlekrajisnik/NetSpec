import { useShopUi } from "@/components/shop/shop-ui-context";
import { Magnetic } from "@/components/shop/motion/magnetic";
import { SplitText } from "@/components/shop/motion/split-text";
import { ShopButton } from "@/components/shop/ui/button";
import { DeviceVisual } from "@/components/shop/visuals/device-visual";
import { heroSlides } from "@/data/site";
import { useParallax } from "@/hooks/use-parallax";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/utils";
import {
  type CSSProperties,
  type PointerEvent,
  type TouchEvent,
  useRef,
  useState,
} from "react";

const SLIDE_DURATION = 6500; // ms koliko jedan slajd stoji prije automatskog prelaza

export function Hero() {
  const { ready } = useShopUi();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStart = useRef(0);
  const slide = heroSlides[index];

  // --parallax na sekciji: pozadina i uređaj se pri skrolu kreću različitim brzinama
  useParallax(sectionRef);

  const go = (next: number) =>
    setIndex((next + heroSlides.length) % heroSlides.length);

  // Miš pomjera slojeve na različite daljine → osjećaj dubine (samo miš, ne dodir)
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const section = sectionRef.current;
    if (!section || reduced || event.pointerType !== "mouse") return;
    const rect = section.getBoundingClientRect();
    section.style.setProperty(
      "--px",
      ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3),
    );
    section.style.setProperty(
      "--py",
      ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3),
    );
  }

  // Prevlačenje prstom lijevo/desno mijenja slajd
  function handleTouchStart(event: TouchEvent) {
    touchStart.current = event.touches[0].clientX;
  }
  function handleTouchEnd(event: TouchEvent) {
    const delta = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(delta) > 60) go(index + (delta < 0 ? 1 : -1));
  }

  return (
    <section
      ref={sectionRef}
      aria-roledescription="karusel"
      aria-label="Istaknute ponude"
      onPointerMove={handlePointerMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="ns-hero relative isolate flex min-h-[694px] flex-col justify-end overflow-hidden bg-biscay lg:h-[848px] lg:min-h-0"
    >
      {/* ---------- Scena (zamjena za fotografiju iz Figme) ---------- */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {/* nebo: tamno gore (da se vide bijela slova menija), svijetlo dolje */}
        <div
          className="absolute inset-x-0 -top-[10%] h-[120%] bg-[linear-gradient(180deg,#0b1d4b_0%,#174a94_24%,#5a9be0_48%,#c4ddf8_74%,#eef6ff_100%)]"
          style={{
            transform: "translate3d(0, calc(var(--parallax, 0) * 60px), 0)",
          }}
        />

        {/* mrežne linije sa "saobraćajem" koji teče */}
        <svg
          className="absolute inset-0 h-full w-full opacity-70"
          viewBox="0 0 1440 848"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          style={{
            transform:
              "translate3d(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -12px + var(--parallax, 0) * 30px), 0)",
          }}
        >
          <g stroke="#ffffff" strokeOpacity=".35" strokeWidth="1.5">
            <path
              className="ns-dash"
              d="M1440 210C1180 250 1120 380 960 420S700 400 560 300 300 190 0 250"
            />
            <path
              className="ns-dash"
              d="M1440 520C1260 470 1200 360 1060 330S820 250 760 120 640 0 600 0"
            />
            <path className="ns-dash" d="M1440 90C1320 150 1260 250 1060 330" />
          </g>
          {[
            [960, 420],
            [1060, 330],
            [560, 300],
            [760, 120],
            [1260, 190],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle
                className="ns-ring"
                style={{ "--i": i } as CSSProperties}
                cx={cx}
                cy={cy}
                r="34"
                stroke="#00fff0"
                strokeWidth="1.5"
              />
              <circle cx={cx} cy={cy} r="5" fill="#00fff0" />
              <circle
                cx={cx}
                cy={cy}
                r="9"
                stroke="#ffffff"
                strokeOpacity=".6"
              />
            </g>
          ))}
        </svg>

        {/* svjetlosni krugovi iza uređaja */}
        <div
          className="absolute top-[12%] right-[-8%] aspect-square w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.55),rgba(255,255,255,0)_70%)] max-lg:top-[2%] max-lg:right-[-30%] max-lg:w-[130%]"
          style={{
            transform:
              "translate3d(calc(var(--px, 0) * 14px), calc(var(--py, 0) * 10px), 0)",
          }}
        />

        {/* uređaji – po jedan za svaki slajd, smjenjuju se pretapanjem */}
        {heroSlides.map((item, i) => (
          <div
            key={item.title}
            className={cn(
              "ns-hero-slide absolute inset-x-[-8%] top-[52px] h-[300px] lg:inset-x-auto lg:top-auto lg:right-[1%] lg:bottom-[5%] lg:h-[74%] lg:w-[58%]",
              i === index && "is-active",
            )}
            style={{
              transform:
                "translate3d(calc(var(--px, 0) * 34px), calc(var(--py, 0) * 22px + var(--parallax, 0) * -70px), 0)",
            }}
          >
            <div className="ns-hero-device h-full w-full">
              <DeviceVisual
                kind={item.visual}
                className="ns-float h-full w-full drop-shadow-[0_40px_50px_rgba(17,40,96,0.35)]"
              />
            </div>
          </div>
        ))}

        {/* izmaglica iza teksta (čitljivost) + tamni vrh iza menija */}
        <div className="absolute inset-0 bg-[radial-gradient(70%_75%_at_12%_82%,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.7)_38%,rgba(255,255,255,0)_72%)] max-lg:bg-[linear-gradient(180deg,rgba(255,255,255,0)_38%,rgba(255,255,255,0.92)_58%)]" />
        <div className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(6,16,44,0.6),rgba(6,16,44,0))]" />
      </div>

      {/* ---------- Tekst slajda ---------- */}
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-8 md:px-10 lg:pb-[34px] xl:px-16">
        {/* key={index}: novi slajd = novi elementi = animacija ulaska krene ispočetka */}
        <div key={index} className="flex max-w-[646px] flex-col">
          <SplitText
            as="h1"
            text={slide.title}
            play={ready}
            className="ns-display ns-h1"
          />
          <p
            className={cn("ns-body mt-4", ready ? "ns-rise" : "opacity-0")}
            style={{ "--d": "350ms" } as CSSProperties}
          >
            {slide.text}
          </p>
          <div
            className={cn("mt-6 lg:mt-10", ready ? "ns-rise" : "opacity-0")}
            style={{ "--d": "480ms" } as CSSProperties}
          >
            <Magnetic className="max-lg:block">
              <ShopButton to={slide.to} size="lg" className="max-lg:w-full">
                {slide.cta}
              </ShopButton>
            </Magnetic>
          </div>
        </div>

        {/* Brojač slajdova: aktivni je "pilula" koja se puni dok slajd traje */}
        <div
          className="mt-6 flex items-center justify-center gap-1 lg:mt-[42px] lg:justify-start"
          role="group"
          aria-label="Izbor slajda"
        >
          {heroSlides.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.title}
                type="button"
                aria-label={`Slajd ${i + 1} od ${heroSlides.length}`}
                aria-current={active}
                onClick={() => go(i)}
                className={cn(
                  "relative h-2 overflow-hidden rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] before:absolute before:-inset-3 lg:h-2.5",
                  active
                    ? "w-8 bg-biscay/25"
                    : "w-2 bg-biscay/35 hover:bg-biscay lg:w-2.5",
                )}
              >
                {active && (
                  <span
                    className={cn(
                      "absolute inset-0 rounded-full bg-biscay",
                      ready && !reduced && "ns-hero-progress",
                    )}
                    style={
                      {
                        "--hero-duration": `${SLIDE_DURATION}ms`,
                      } as CSSProperties
                    }
                    onAnimationEnd={() => go(index + 1)}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
