"use client";

import type { Messages } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuthStore } from "@/store/admin-auth";
import { adminAuthLogout } from "@/lib/admin-auth-api";
import LogoLockup from "@/components/brand/LogoLockup";
import LogoMark from "@/components/brand/LogoMark";
import { AdminNavIcon, type AdminNavIconName } from "@/components/admin/AdminSidebarIcons";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { PayoutPendingBanner } from "@/components/admin/PayoutPendingBanner";

type NavItem = { href: string; label: string; icon: AdminNavIconName };

const dashboardNavItem = (m: Messages): NavItem => ({ href: "/admin", label: m.admin.dashboard, icon: "dashboard" });

function baseNavItems(m: Messages): NavItem[] {
  return [
    { href: "/admin/venues", label: m.admin.estadios, icon: "venues" },
    { href: "/admin/events", label: m.admin.eventos2, icon: "events" },
    { href: "/admin/tickets/scan", label: m.admin.validarIngresso2, icon: "scan" },
  ];
}

// Catalog (sports/leagues/teams) is platform-wide data — only platform_admin can read or write it.
const catalogNavItem = (m: Messages): NavItem => ({ href: "/admin/catalogo", label: m.admin.catalogo, icon: "catalog" });

const equipeNavItem = (m: Messages): NavItem => ({ href: "/admin/equipe", label: m.admin.equipe, icon: "equipe" });

// The tenant's own settings — the singular counterpart of /admin/organizacoes,
// which is the platform's view across every tenant.
const organizacaoNavItem = (m: Messages): NavItem => ({
  href: "/admin/organizacao",
  label: m.admin.organizacao,
  icon: "orgs",
});

const platformNavItem = (m: Messages): NavItem => ({
  href: "/admin/organizacoes",
  label: m.admin.organizacoes,
  icon: "orgs",
});

const leadsNavItem = (m: Messages): NavItem => ({ href: "/admin/leads", label: m.admin.leads, icon: "orgs" });

function sidebarNavForRole(role: string | undefined, m: Messages): NavItem[] {
  if (role === "staff") {
    return [{ href: "/admin/tickets/scan", label: m.admin.validarIngresso2, icon: "scan" }];
  }
  if (role === "platform_admin") {
    const [venues, events, scan] = baseNavItems(m);
    return [dashboardNavItem(m), leadsNavItem(m), platformNavItem(m), venues, events, catalogNavItem(m), scan];
  }
  if (role === "admin" || role === "organizer") {
    return [dashboardNavItem(m), organizacaoNavItem(m), equipeNavItem(m), ...baseNavItems(m)];
  }
  return [dashboardNavItem(m), ...baseNavItems(m)];
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { m } = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const { adminUser, clear } = useAdminAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  async function handleLogout() {
    try {
      await adminAuthLogout();
    } finally {
      clear();
      router.replace("/admin/login");
    }
  }

  const navLinkClass = (isActive: boolean) =>
    [
      "flex items-center gap-2.5 px-3 py-2.5 text-sm font-display font-semibold tracking-wide transition-colors duration-150 rounded-[var(--r-3)]",
      isActive
        ? "bg-[var(--brand-magenta)] text-white"
        : "text-[var(--fg-1)] hover:bg-[var(--bg-3)] hover:text-[var(--fg-0)]",
    ].join(" ");

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-lowest">
      <header className="lg:hidden flex items-center justify-between px-4 h-14 bg-surface-low border-b border-outline-variant shrink-0">
        <Link href="/" className="flex items-center group" style={{ textDecoration: "none" }}>
          <LogoLockup height={22} className="group-hover:opacity-90 transition-opacity duration-150" />
        </Link>
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="p-2 text-[var(--fg-2)] hover:text-[var(--fg-0)] transition-colors duration-150 rounded-[var(--r-3)]"
          aria-label={sidebarOpen ? m.admin.fecharMenu : m.admin.abrirMenu}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <CloseIcon /> : <HamburgerIcon />}
        </button>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          "fixed lg:static inset-y-0 left-0 z-40 w-[240px] shrink-0",
          "bg-surface-low border-r border-outline-variant flex flex-col",
          "transition-transform duration-300 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        <div className="hidden lg:flex px-5 py-5 border-b border-outline-variant items-center gap-3">
          <Link href="/" aria-label={m.admin.irParaAPaginaInicial} style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>
            <LogoMark size={26} />
          </Link>
          <div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 15,
                letterSpacing: "0.08em",
                lineHeight: 1,
                textTransform: "uppercase",
                color: "var(--fg-0)",
              }}
            >
              Catraca<span style={{ color: "var(--brand-magenta)" }}>.</span>
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                color: "var(--fg-2)",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                marginTop: 3,
              }}
            >
              Painel Admin
            </div>
          </div>
        </div>

        <div className="lg:hidden px-4 py-4 border-b border-outline-variant">
          <p
            className="text-[10px] uppercase tracking-[0.12em]"
            style={{ color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}
          >
            Painel administrativo
          </p>
        </div>

        <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5">
          {sidebarNavForRole(adminUser?.role, m).map((item) => {
            const isActive =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={navLinkClass(isActive)}>
                <AdminNavIcon name={item.icon} className="shrink-0 opacity-90" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-outline-variant flex flex-col gap-2">
          <div className="px-2">
            <p className="text-xs font-body text-on-surface/40 truncate">{adminUser?.email}</p>
            <p className="text-xs font-display font-semibold text-on-surface/60 uppercase tracking-tight mt-0.5">
              {adminUser?.role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-[var(--r-3)] text-xs font-display font-semibold text-on-surface/50 hover:bg-error/10 hover:text-error transition-colors duration-150 w-full text-left"
          >
            <LogoutGlyph />
            Sair do painel
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto min-w-0 flex flex-col">
        <div className="hidden lg:block">
          <AdminTopbar />
        </div>
        <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 py-6 md:py-8">
          <PayoutPendingBanner />
          {children}
        </div>
      </main>
    </div>
  );
}

function LogoutGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function HamburgerIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
