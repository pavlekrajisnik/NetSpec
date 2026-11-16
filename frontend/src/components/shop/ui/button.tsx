import { cn } from "@/utils";
import type { ReactNode } from "react";
import { Link } from "react-router";

type ButtonVariant = "primary" | "secondary" | "outline";
type ButtonSize = "md" | "lg";

type CommonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Dugme preko cijele širine roditelja. */
  block?: boolean;
  className?: string;
};

type ButtonAsButton = CommonProps & {
  to?: undefined;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

type ButtonAsLink = CommonProps & {
  /** Ako postoji "to", dugme je zapravo link (vodi na drugu stranicu). */
  to: string;
};

const sizes: Record<ButtonSize, string> = {
  md: "h-12 px-8",
  lg: "h-[52px] px-8 lg:h-12",
};

/**
 * Glavno dugme prodavnice (Figma: Primary / Secondary).
 * Hover efekat: pozadina se prelije odozdo, a tekst se "zarola" – zato je
 * tekst ispisan dva puta (drugi primjerak je sakriven od čitača ekrana).
 */
export function ShopButton(props: ButtonAsButton | ButtonAsLink) {
  const { children, variant = "primary", size = "md", block, className } = props;

  const classes = cn("ns-btn", `ns-btn-${variant}`, sizes[size], block && "w-full", className);
  const content = (
    <>
      <span className="ns-btn-label">{children}</span>
      <span className="ns-btn-label" aria-hidden="true">
        {children}
      </span>
    </>
  );

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={classes}
    >
      {content}
    </button>
  );
}
