/** Stroke icons for admin sidebar (aligned with design system). */

import type { SVGProps } from "react";

const stroke = {
  width: 1.75 as const,
  cap: "round" as const,
  join: "round" as const,
};

function Svg({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke.width}
      strokeLinecap={stroke.cap}
      strokeLinejoin={stroke.join}
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconAdminDashboard(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
    </Svg>
  );
}

export function IconAdminVenues(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13z" />
      <circle cx="12" cy="9" r="2.5" />
    </Svg>
  );
}

export function IconAdminEvents(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </Svg>
  );
}

export function IconAdminScan(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1" />
    </Svg>
  );
}

export function IconAdminTeam(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  );
}

export function IconAdminOrgs(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <rect x="4" y="4" width="16" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </Svg>
  );
}

export type AdminNavIconName =
  | "dashboard"
  | "venues"
  | "events"
  | "scan"
  | "equipe"
  | "orgs"
  | "catalog";

export function IconAdminCatalog(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
    </Svg>
  );
}

export function AdminNavIcon({
  name,
  className,
}: {
  name: AdminNavIconName;
  className?: string;
}) {
  const p = { className };
  switch (name) {
    case "dashboard":
      return <IconAdminDashboard {...p} />;
    case "venues":
      return <IconAdminVenues {...p} />;
    case "events":
      return <IconAdminEvents {...p} />;
    case "scan":
      return <IconAdminScan {...p} />;
    case "equipe":
      return <IconAdminTeam {...p} />;
    case "orgs":
      return <IconAdminOrgs {...p} />;
    case "catalog":
      return <IconAdminCatalog {...p} />;
    default:
      return null;
  }
}
