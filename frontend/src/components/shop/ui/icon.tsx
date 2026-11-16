import type { ReactNode, SVGProps } from "react";

// Sve ikonice prodavnice na jednom mjestu (linijske, 24×24, boja = currentColor).
// Nova ikonica = novi red u ovoj mapi.
const paths = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </>
  ),
  heart: (
    <path d="M12 20.5s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.2-7.5 10.2Z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12.5H6L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2.2l2.3 11h10.2l1.8-8H6.4" />
      <circle cx="9.5" cy="19" r="1.4" />
      <circle cx="16.5" cy="19" r="1.4" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "arrow-up-right": <path d="M7 17 17 7M8 7h9v9" />,
  "arrow-left": <path d="M19 12H5m6-6-6 6 6 6" />,
  "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  truck: (
    <>
      <path d="M3 6.5h10.5v10H3zM13.5 10h4l3 3.2v3.3h-7" />
      <circle cx="7.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6l-7-2.5Z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </>
  ),
  package: (
    <>
      <path d="M12 3.5 4 7.5v9l8 4 8-4v-9l-8-4Z" />
      <path d="m4 7.5 8 4 8-4M12 11.5v9M8 5.5l8 4" />
    </>
  ),
  percent: (
    <>
      <path d="M12 2.8 14.3 5l3.1-.4.6 3.1 2.8 1.5-1.4 2.8 1.4 2.8-2.8 1.5-.6 3.1-3.1-.4L12 21.2 9.7 19l-3.1.4-.6-3.1-2.8-1.5L4.6 12 3.2 9.2 6 7.7l.6-3.1 3.1.4L12 2.8Z" />
      <path d="m9.5 14.5 5-5" />
      <circle cx="9.6" cy="9.6" r=".6" />
      <circle cx="14.4" cy="14.4" r=".6" />
    </>
  ),
  headset: (
    <>
      <path d="M4.5 13.5V12a7.5 7.5 0 0 1 15 0v1.5" />
      <path d="M4.5 13h2.2v5H5.5a1 1 0 0 1-1-1v-4ZM17.3 13h2.2v4a1 1 0 0 1-1 1h-1.2v-5ZM19 18c0 1.7-1.6 2.5-4 2.5h-2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M7 20h10M5 7h14" />
      <path d="m5 7-2.5 6a2.7 2.7 0 0 0 5 0L5 7ZM19 7l-2.5 6a2.7 2.7 0 0 0 5 0L19 7Z" />
    </>
  ),
  wifi: (
    <>
      <path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.4a4.2 4.2 0 0 1 6 0" />
      <circle cx="12" cy="19.3" r=".8" />
    </>
  ),
  bolt: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  cpu: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <path d="M10 10h4v4h-4zM9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </>
  ),
  share: (
    <>
      <circle cx="6.5" cy="12" r="2.3" />
      <circle cx="17" cy="6" r="2.3" />
      <circle cx="17" cy="18" r="2.3" />
      <path d="m8.6 11 6.3-3.8M8.6 13l6.3 3.8" />
    </>
  ),
  "thumb-up": (
    <>
      <path d="M7 10v11" />
      <path d="M14.5 6.2 13.7 10h5.2a1.8 1.8 0 0 1 1.7 2.3l-2 7a1.8 1.8 0 0 1-1.7 1.3H4.8A1.8 1.8 0 0 1 3 18.8v-7A1.8 1.8 0 0 1 4.8 10H7l4-7.5a2.7 2.7 0 0 1 3.5 3.7Z" />
    </>
  ),
  "thumb-down": (
    <>
      <path d="M17 14V3" />
      <path d="M9.5 17.8 10.3 14H5.1a1.8 1.8 0 0 1-1.7-2.3l2-7A1.8 1.8 0 0 1 7.1 3.4h12.1A1.8 1.8 0 0 1 21 5.2v7a1.8 1.8 0 0 1-1.8 1.8H17l-4 7.5a2.7 2.7 0 0 1-3.5-3.7Z" />
    </>
  ),
  facebook: <path d="M14 8.5V7a1.5 1.5 0 0 1 1.5-1.5H17V3h-2.5A3.5 3.5 0 0 0 11 6.5v2H8.5V11H11v10h3V11h2.5l.5-2.5H14Z" />,
  linkedin: (
    <>
      <path d="M4.5 9.5h3V20h-3zM10 9.5h2.9V11c.5-1 1.7-1.8 3.3-1.8 3 0 3.8 1.9 3.8 4.6V20h-3v-5.5c0-1.4-.4-2.4-1.7-2.4-1.4 0-2.3 1-2.3 2.4V20h-3V9.5Z" />
      <circle cx="6" cy="5.5" r="1.7" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17" cy="7" r=".7" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
};

export function Icon({ name, size = 24, strokeWidth = 1.6, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
