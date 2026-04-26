"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";

const ITEMS: Array<{ href: string; label: string; icon: keyof typeof Icon; match?: (p: string) => boolean }> = [
  { href: "/", label: "Início", icon: "ticket", match: (p) => p === "/" },
  { href: "/search", label: "Explorar", icon: "search", match: (p) => p.startsWith("/search") },
  {
    href: "/tickets",
    label: "Ingressos",
    icon: "qr",
    match: (p) => p.startsWith("/tickets"),
  },
  { href: "/profile", label: "Conta", icon: "user", match: (p) => p.startsWith("/profile") },
];

export function BottomNav() {
  const pathname = usePathname();

  // Hide on admin routes — operator mode uses its own sidebar.
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Navegação principal"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        display: "none",
        gridTemplateColumns: `repeat(${ITEMS.length}, 1fr)`,
        background: "var(--bg-1)",
        borderTop: "1px solid var(--line)",
        padding: "8px 4px calc(8px + env(safe-area-inset-bottom))",
        zIndex: 50,
      }}
      className="bottom-nav"
    >
      {ITEMS.map((it) => {
        const I = Icon[it.icon];
        const active = it.match ? it.match(pathname) : pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              padding: "6px 4px",
              color: active ? "var(--brand-magenta)" : "var(--fg-2)",
              textDecoration: "none",
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            <I size={20} stroke={active ? 2.4 : 1.8} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
