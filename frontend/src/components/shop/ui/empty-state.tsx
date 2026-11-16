import { Reveal } from "../motion/reveal";
import { ShopButton } from "./button";
import { Icon, type IconName } from "./icon";

type EmptyStateProps = {
  icon: IconName;
  title: string;
  text: string;
  actionLabel?: string;
  actionTo?: string;
};

/** Prikaz kad je lista prazna (prazna korpa, prazna lista želja…). */
export function EmptyState({ icon, title, text, actionLabel = "Pogledaj proizvode", actionTo = "/#najprodavanije" }: EmptyStateProps) {
  return (
    <Reveal className="flex flex-col items-center gap-5 rounded-xl bg-shop-card px-6 py-16 text-center lg:py-24">
      <span className="grid size-20 place-items-center rounded-full bg-biscay text-aqua">
        <Icon name={icon} size={36} strokeWidth={1.4} />
      </span>
      <h2 className="ns-display ns-h3">{title}</h2>
      <p className="ns-body max-w-md">{text}</p>
      <ShopButton to={actionTo} className="mt-2">
        {actionLabel}
      </ShopButton>
    </Reveal>
  );
}
