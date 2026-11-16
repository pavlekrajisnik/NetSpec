import { cn } from "@/utils";

type LogoProps = {
  className?: string;
};

/** NetSpec znak: tri povezana čvora (mreža) + natpis. Boja = currentColor. */
export function Logo({ className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M6 21 14 7l8 14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 21h16" stroke="currentColor" strokeWidth="2" opacity=".45" />
        <circle cx="14" cy="7" r="3.2" fill="#00fff0" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="6" cy="21" r="3.2" fill="currentColor" />
        <circle cx="22" cy="21" r="3.2" fill="currentColor" />
      </svg>
      <span className="font-display text-[30px] leading-none font-extrabold tracking-[0.04em] uppercase">
        NetSpec
      </span>
    </span>
  );
}
