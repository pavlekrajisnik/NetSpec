import type { DeviceKind } from "@/lib/shop-visual";
import { cn } from "@/utils";
import { type CSSProperties, type ReactNode, useId } from "react";

// Crteži uređaja (SVG) koji stoje umjesto fotografija dok ih ne dobijemo.
// Kad stignu prave slike: <DeviceVisual kind=… /> se zamijeni sa <img src=… />.

type DeviceVisualProps = {
  kind: DeviceKind;
  className?: string;
  /** Naslov za čitače ekrana; bez njega je crtež samo ukras. */
  title?: string;
};

const NAVY = "#112860";
const OCEAN = "#1c559d";
const AQUA = "#00fff0";
const EDGE = "#c9d3e3";

const led = (i: number) => ({ "--i": i }) as CSSProperties;

type Ids = { body: string; dark: string; shadow: string; metal: string };

function Shadow({
  ids,
  cy = 256,
  rx = 150,
}: {
  ids: Ids;
  cy?: number;
  rx?: number;
}) {
  return (
    <ellipse cx="200" cy={cy} rx={rx} ry="13" fill={`url(#${ids.shadow})`} />
  );
}

function Router({ ids }: { ids: Ids }) {
  const antennas = [
    { x: 88, angle: -11 },
    { x: 150, angle: -4 },
    { x: 250, angle: 4 },
    { x: 312, angle: 11 },
  ];
  return (
    <>
      <Shadow ids={ids} />
      {antennas.map(({ x, angle }) => (
        <g key={x} transform={`rotate(${angle} ${x} 190)`}>
          <rect
            x={x - 7}
            y="52"
            width="14"
            height="142"
            rx="7"
            fill={`url(#${ids.dark})`}
          />
          <rect x={x - 7} y="52" width="14" height="20" rx="7" fill={OCEAN} />
          <rect x={x - 9} y="176" width="18" height="16" rx="4" fill={NAVY} />
        </g>
      ))}
      <path d="M74 178h252l26 24H48l26-24Z" fill="#ffffff" />
      <path
        d="M96 186h208M88 193h224"
        stroke={EDGE}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="48"
        y="200"
        width="304"
        height="50"
        rx="10"
        fill={`url(#${ids.body})`}
      />
      <rect
        x="48"
        y="200"
        width="304"
        height="50"
        rx="10"
        fill="none"
        stroke={EDGE}
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          className="ns-led"
          style={led(i)}
          cx={78 + i * 15}
          cy="225"
          r="3.2"
          fill={AQUA}
          stroke={OCEAN}
          strokeWidth=".8"
        />
      ))}
      <rect
        x="236"
        y="219"
        width="88"
        height="12"
        rx="6"
        fill={NAVY}
        opacity=".12"
      />
      <rect x="296" y="221" width="24" height="8" rx="4" fill={OCEAN} />
    </>
  );
}

function Switch({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={222} rx={170} />
      <rect x="20" y="126" width="18" height="68" rx="3" fill={EDGE} />
      <rect x="362" y="126" width="18" height="68" rx="3" fill={EDGE} />
      <circle cx="29" cy="140" r="3" fill="#fff" />
      <circle cx="29" cy="180" r="3" fill="#fff" />
      <circle cx="371" cy="140" r="3" fill="#fff" />
      <circle cx="371" cy="180" r="3" fill="#fff" />
      <rect
        x="36"
        y="116"
        width="328"
        height="88"
        rx="8"
        fill={`url(#${ids.body})`}
        stroke={EDGE}
      />
      <path
        d="M44 122h312"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="ns-led"
          style={led(i * 2)}
          cx="56"
          cy={140 + i * 12}
          r="2.6"
          fill={AQUA}
          stroke={OCEAN}
          strokeWidth=".7"
        />
      ))}
      <rect
        x="50"
        y="178"
        width="22"
        height="8"
        rx="4"
        fill={NAVY}
        opacity=".15"
      />
      {Array.from({ length: 24 }, (_, i) => {
        const column = i % 12;
        const row = Math.floor(i / 12);
        const x = 84 + column * 17.5;
        const y = 134 + row * 30;
        return (
          <g key={i}>
            <rect x={x} y={y} width="14" height="20" rx="2" fill={NAVY} />
            <rect
              className="ns-led"
              style={led(i)}
              x={x + 2}
              y={y + 2}
              width="4"
              height="2.5"
              rx="1"
              fill={AQUA}
            />
          </g>
        );
      })}
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={300 + (i % 4) * 14}
          y={134 + Math.floor(i / 4) * 30}
          width="11"
          height="20"
          rx="2"
          fill={OCEAN}
        />
      ))}
    </>
  );
}

function AccessPoint({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={250} rx={130} />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${160 - i * 26} ${112 - i * 12}a${46 + i * 30} ${46 + i * 30} 0 0 1 ${80 + i * 52} 0`}
          fill="none"
          stroke={OCEAN}
          strokeWidth="5"
          strokeLinecap="round"
          opacity={0.75 - i * 0.22}
        />
      ))}
      <ellipse cx="200" cy="196" rx="132" ry="48" fill={EDGE} />
      <ellipse cx="200" cy="184" rx="132" ry="48" fill={`url(#${ids.body})`} />
      <ellipse
        cx="200"
        cy="184"
        rx="132"
        ry="48"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
      />
      <ellipse
        className="ns-led"
        cx="200"
        cy="184"
        rx="66"
        ry="24"
        fill="none"
        stroke={AQUA}
        strokeWidth="4"
      />
      <ellipse
        cx="200"
        cy="184"
        rx="66"
        ry="24"
        fill="none"
        stroke={OCEAN}
        strokeWidth="1"
        opacity=".5"
      />
      <ellipse cx="200" cy="184" rx="10" ry="4" fill={NAVY} />
    </>
  );
}

function Sfp({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={236} rx={140} />
      <path
        d="M322 118c40-4 62-30 44-66"
        fill="none"
        stroke={OCEAN}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M326 140c52 2 84-34 62-80"
        fill="none"
        stroke={AQUA}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M326 140c52 2 84-34 62-80"
        fill="none"
        stroke={OCEAN}
        strokeWidth="1"
        opacity=".5"
      />
      <g transform="rotate(-10 200 150)">
        <rect x="58" y="138" width="24" height="26" rx="2" fill="#d9b25c" />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x="60"
            y={141 + i * 6}
            width="14"
            height="3"
            fill="#a9822f"
          />
        ))}
        <rect
          x="80"
          y="126"
          width="212"
          height="50"
          rx="6"
          fill={`url(#${ids.metal})`}
          stroke={EDGE}
        />
        <rect x="108" y="135" width="124" height="32" rx="3" fill="#fff" />
        <rect x="116" y="142" width="62" height="5" rx="2.5" fill={NAVY} />
        <rect x="116" y="152" width="94" height="4" rx="2" fill={EDGE} />
        <rect
          x="246"
          y="136"
          width="30"
          height="30"
          rx="3"
          fill={AQUA}
          opacity=".9"
        />
        <rect x="290" y="120" width="40" height="62" rx="5" fill={NAVY} />
        <rect x="298" y="128" width="24" height="20" rx="2" fill="#0a1736" />
        <rect x="298" y="154" width="24" height="20" rx="2" fill="#0a1736" />
        <path
          d="M286 122h48"
          stroke={OCEAN}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Cable({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={248} rx={150} />
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse
          key={i}
          cx="180"
          cy="150"
          rx={118 - i * 11}
          ry={78 - i * 8}
          fill="none"
          stroke={i % 2 ? "#123c96" : OCEAN}
          strokeWidth="9"
        />
      ))}
      <path
        d="M292 172c44 6 58 34 34 58"
        fill="none"
        stroke={OCEAN}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <g transform="rotate(38 318 236)">
        <rect x="298" y="222" width="20" height="26" rx="3" fill={NAVY} />
        <rect
          x="314"
          y="218"
          width="42"
          height="34"
          rx="4"
          fill="#f4f7fc"
          stroke={EDGE}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x="342"
            y={222 + i * 4.5}
            width="12"
            height="2.5"
            fill="#d9b25c"
          />
        ))}
        <rect x="320" y="212" width="20" height="8" rx="2" fill={EDGE} />
      </g>
      <rect x="150" y="214" width="60" height="18" rx="5" fill={NAVY} />
      <rect x="158" y="220" width="30" height="6" rx="3" fill={AQUA} />
    </>
  );
}

function Antenna({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={262} rx={90} />
      <rect
        x="192"
        y="150"
        width="16"
        height="108"
        rx="4"
        fill={`url(#${ids.dark})`}
      />
      <rect x="176" y="250" width="48" height="10" rx="5" fill={NAVY} />
      <rect x="180" y="176" width="40" height="22" rx="5" fill={OCEAN} />
      <circle cx="200" cy="122" r="92" fill={EDGE} />
      <circle cx="200" cy="118" r="92" fill={`url(#${ids.body})`} />
      <circle
        cx="200"
        cy="118"
        r="92"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
      />
      <circle
        cx="200"
        cy="118"
        r="62"
        fill="none"
        stroke={EDGE}
        strokeWidth="2"
      />
      <path
        d="M200 118 140 62M200 118l60-56M200 118v78"
        stroke="#9fb0cb"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="200" cy="118" r="15" fill={NAVY} />
      <circle className="ns-led" cx="200" cy="118" r="5" fill={AQUA} />
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M${312 + i * 22} ${78 - i * 14}a${56 + i * 26} ${56 + i * 26} 0 0 1 0 ${80 + i * 28}`}
          fill="none"
          stroke={OCEAN}
          strokeWidth="5"
          strokeLinecap="round"
          opacity={0.7 - i * 0.3}
        />
      ))}
    </>
  );
}

function Rack({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={272} rx={110} />
      <rect
        x="116"
        y="26"
        width="168"
        height="240"
        rx="9"
        fill={`url(#${ids.dark})`}
      />
      <rect x="128" y="38" width="144" height="216" rx="4" fill="#0a1736" />
      {Array.from({ length: 8 }, (_, i) => {
        const y = 46 + i * 26;
        const filled = i !== 3 && i !== 6;
        return (
          <g key={i} opacity={filled ? 1 : 0.35}>
            <rect
              x="136"
              y={y}
              width="128"
              height="19"
              rx="2"
              fill={filled ? "#eef2f9" : OCEAN}
            />
            {filled &&
              [0, 1, 2, 3, 4, 5, 6, 7].map((p) => (
                <rect
                  key={p}
                  x={160 + p * 11}
                  y={y + 6}
                  width="8"
                  height="7"
                  rx="1"
                  fill={NAVY}
                />
              ))}
            {filled && (
              <circle
                className="ns-led"
                style={led(i)}
                cx="146"
                cy={y + 9.5}
                r="2.4"
                fill={AQUA}
                stroke={OCEAN}
                strokeWidth=".6"
              />
            )}
          </g>
        );
      })}
      <path d="M128 38h66l-40 216h-26V38Z" fill="#fff" opacity=".07" />
      <rect x="276" y="130" width="5" height="34" rx="2.5" fill={AQUA} />
    </>
  );
}

function Firewall({ ids }: { ids: Ids }) {
  return (
    <>
      <Shadow ids={ids} cy={236} rx={150} />
      <path d="M84 132h232l22 22H62l22-22Z" fill="#fff" />
      <rect
        x="62"
        y="152"
        width="276"
        height="70"
        rx="10"
        fill={`url(#${ids.body})`}
        stroke={EDGE}
      />
      <path
        d="M104 166 86 172v13c0 11 7 19 18 23 11-4 18-12 18-23v-13l-18-6Z"
        fill={NAVY}
      />
      <path
        d="m96 187 6 6 11-12"
        fill="none"
        stroke={AQUA}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect
            x={150 + i * 24}
            y="176"
            width="18"
            height="24"
            rx="2"
            fill={i < 2 ? OCEAN : NAVY}
          />
          <rect
            className="ns-led"
            style={led(i)}
            x={152 + i * 24}
            y="178"
            width="5"
            height="3"
            rx="1"
            fill={AQUA}
          />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          className="ns-led"
          style={led(i + 3)}
          cx={304 + i * 10}
          cy="168"
          r="2.6"
          fill={AQUA}
          stroke={OCEAN}
          strokeWidth=".7"
        />
      ))}
      <rect
        x="300"
        y="192"
        width="26"
        height="8"
        rx="4"
        fill={NAVY}
        opacity=".14"
      />
    </>
  );
}

const drawings: Record<DeviceKind, (props: { ids: Ids }) => ReactNode> = {
  router: Router,
  switch: Switch,
  ap: AccessPoint,
  sfp: Sfp,
  cable: Cable,
  antenna: Antenna,
  rack: Rack,
  firewall: Firewall,
};

export function DeviceVisual({ kind, className, title }: DeviceVisualProps) {
  // useId daje jedinstven prefiks, pa se gradijenti više crteža na stranici ne miješaju
  const id = useId();
  const ids: Ids = {
    body: `${id}-body`,
    dark: `${id}-dark`,
    shadow: `${id}-shadow`,
    metal: `${id}-metal`,
  };
  const Drawing = drawings[kind];

  return (
    <svg
      viewBox="0 0 400 300"
      className={cn("block", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={ids.body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dde5f1" />
        </linearGradient>
        <linearGradient id={ids.dark} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1b3a80" />
          <stop offset="1" stopColor={NAVY} />
        </linearGradient>
        <linearGradient id={ids.metal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f8fc" />
          <stop offset=".5" stopColor="#cdd6e4" />
          <stop offset="1" stopColor="#eef2f8" />
        </linearGradient>
        <radialGradient id={ids.shadow}>
          <stop offset="0" stopColor={NAVY} stopOpacity=".28" />
          <stop offset="1" stopColor={NAVY} stopOpacity="0" />
        </radialGradient>
      </defs>
      <Drawing ids={ids} />
    </svg>
  );
}
