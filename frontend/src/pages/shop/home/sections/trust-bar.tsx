import { Marquee } from "@/components/shop/motion/marquee";
import { Icon } from "@/components/shop/ui/icon";
import { trustItems } from "@/data/site";

/** Tamnoplava traka ispod hero slike sa prednostima kupovine (Figma: Trust Pillows). */
export function TrustBar() {
  return (
    <div className="bg-biscay py-3 text-snow lg:py-3.5">
      <Marquee duration={36} pauseOnHover>
        <ul className="flex items-center" aria-label="Prednosti kupovine">
          {trustItems.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 pr-14 whitespace-nowrap"
            >
              <Icon name={item.icon} className="text-aqua" />
              <span className="text-sm leading-6 font-bold tracking-[0.064em] uppercase lg:text-base">
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </Marquee>
    </div>
  );
}
