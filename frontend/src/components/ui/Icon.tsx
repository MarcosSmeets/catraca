import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "stroke"> {
  size?: number;
  stroke?: number;
}

type IconComponent = (props: IconProps) => ReactNode;

const make = (paths: ReactNode): IconComponent =>
  function CatracaIcon({ size = 20, stroke = 1.8, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...rest}
      >
        {paths}
      </svg>
    );
  };

export const Icon = {
  search: make(
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>,
  ),
  calendar: make(
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </>,
  ),
  map: make(
    <>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
      <path d="M9 4v14M15 6v14" />
    </>,
  ),
  ticket: make(
    <>
      <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z" />
      <path d="M13 7v2M13 11v2M13 15v2" />
    </>,
  ),
  qr: make(
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" />
    </>,
  ),
  chevron: make(<path d="m9 6 6 6-6 6" />),
  chevronDown: make(<path d="m6 9 6 6 6-6" />),
  chevronLeft: make(<path d="m15 6-6 6 6 6" />),
  chevronUp: make(<path d="m6 15 6-6 6 6" />),
  user: make(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
  ),
  menu: make(<path d="M4 7h16M4 12h16M4 17h16" />),
  close: make(<path d="M6 6l12 12M18 6 6 18" />),
  plus: make(<path d="M12 5v14M5 12h14" />),
  minus: make(<path d="M5 12h14" />),
  heart: make(<path d="M12 21s-8-5.2-8-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.8-8 11-8 11z" />),
  share: make(
    <>
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="18" cy="18" r="3" />
      <path d="m8.6 10.5 6.8-3M8.6 13.5l6.8 3" />
    </>,
  ),
  pin: make(
    <>
      <path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13z" />
      <circle cx="12" cy="9" r="2.5" />
    </>,
  ),
  clock: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
  ),
  check: make(<path d="M5 12l4 4 10-10" />),
  filter: make(<path d="M4 5h16l-6 8v6l-4-2v-4z" />),
  sun: make(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>,
  ),
  moon: make(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />),
  arrow: make(<path d="M5 12h14M13 6l6 6-6 6" />),
  arrowLeft: make(<path d="M19 12H5M11 18l-6-6 6-6" />),
  spark: make(
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />,
  ),
  tag: make(
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="8" cy="8" r="1.5" />
    </>,
  ),
  trash: make(<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />),
  refresh: make(
    <>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </>,
  ),
  lock: make(
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>,
  ),
  shield: make(
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </>,
  ),
  cart: make(
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
      <path d="M3 4h2l2.2 11a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L20 8H6" />
    </>,
  ),
  football: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3l3 4-1 5h-4l-1-5zM3.5 9 7 11M20.5 9 17 11M5 18l3-1M19 18l-3-1M12 21v-5" />
    </>,
  ),
  basketball: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3v18M5.6 5.6c3.2 3.2 3.2 9.6 0 12.8M18.4 5.6c-3.2 3.2-3.2 9.6 0 12.8" />
    </>,
  ),
  volleyball: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9M3 12c4-1 7-1 10 1s5 5 5 9M3 12c4 1 7 1 10-1s5-5 5-9" />
    </>,
  ),
  futsal: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m12 6 4 3-1.5 5h-5L8 9zM12 6V3M16 9l3-1M8 9l-3-1M9.5 14l-2 3M14.5 14l2 3" />
    </>,
  ),
  tennis: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9C7 10 9 13 9 17c0 1.4-.3 2.7-.8 3.7M20.5 9C17 10 15 13 15 17c0 1.4.3 2.7.8 3.7" />
    </>,
  ),
  running: make(
    <>
      <circle cx="15" cy="4.5" r="2" />
      <path d="M13.5 9.5 10 12l2 3-1 5" />
      <path d="M13.5 9.5 17 11l1.5 4" />
      <path d="M12 15l-3.5 1.5L6 21" />
      <path d="M10 12 6.5 9.5 3 10.5" />
    </>,
  ),
  swim: make(
    <>
      <path d="M3 18c2-2 3-2 5 0s3 2 5 0 3-2 5 0 3 2 3 2" />
      <path d="M3 13c2-2 3-2 5 0s3 2 5 0 3-2 5 0 3 2 3 2" />
      <circle cx="17" cy="6" r="2" />
      <path d="M9 11l4-3" />
    </>,
  ),
  // Gate-outcome glyphs. Each scan verdict needs its own silhouette, because
  // hue alone does not survive glare or a colour-blind operator.
  userCheck: make(
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-3.9 3.1-7 7-7" />
      <path d="M15 18l2.5 2.5L22 16" />
    </>,
  ),
  ticketOff: make(
    <>
      <path d="M3 9V7a2 2 0 0 1 2-2h9" />
      <path d="M21 11V7a2 2 0 0 0-2-2h-1" />
      <path d="M3 15v2a2 2 0 0 0 2 2h11" />
      <path d="M21 13v4a2 2 0 0 1-.6 1.4" />
      <path d="M3 9a3 3 0 0 1 0 6" />
      <path d="M21 9a3 3 0 0 0 0 6" />
      <path d="M4 20 20 4" />
    </>,
  ),
  help: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6" />
      <path d="M12 17.5h.01" />
    </>,
  ),
  qrOff: make(
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 3h7v7" />
      <path d="M14 20h3" />
      <path d="M4 20 20 4" />
    </>,
  ),
  cloudOff: make(
    <>
      <path d="M6.5 18a4.5 4.5 0 0 1-.6-8.96" />
      <path d="M9 5.5A6 6 0 0 1 18.4 10h.6a3.5 3.5 0 0 1 2.3 6.1" />
      <path d="M9 18h8" />
      <path d="M3 3l18 18" />
    </>,
  ),
} satisfies Record<string, IconComponent>;

export type IconName = keyof typeof Icon;
export default Icon;
