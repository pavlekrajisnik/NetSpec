import { type ReactNode, useId, useState } from "react";
import { Icon } from "./icon";

type AccordionItemProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
};

/**
 * Stavka harmonike (Figma: Product Description). Klik na naslov otvara/zatvara sadržaj.
 * Visina se animira u CSS-u (.ns-acc u shop.css), bez mjerenja u JavaScriptu.
 */
export function AccordionItem({ title, children, defaultOpen = false }: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="ns-acc border-b border-shop-line last:border-b-0" data-open={open}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="group/acc flex w-full items-center justify-between gap-6 px-5 py-6 text-left lg:px-8 lg:py-8"
        >
          <span className="ns-display text-[28px] leading-none tracking-[0.02em] lg:text-4xl">{title}</span>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-shop-mute text-biscay transition-[background-color,color,border-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/acc:border-biscay group-hover/acc:bg-biscay group-hover/acc:text-snow group-aria-expanded/acc:rotate-[135deg]">
            <Icon name="plus" size={20} />
          </span>
        </button>
      </h3>
      <div id={id} role="region" aria-label={title} className="ns-acc-body" inert={!open}>
        <div>
          <div className="ns-acc-inner px-5 pb-8 lg:px-8 lg:pb-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
