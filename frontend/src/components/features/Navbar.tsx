"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { logout } from "@/lib/auth-api";
import LogoLockup from "@/components/brand/LogoLockup";
import Icon from "@/components/ui/Icon";
import { LocaleSwitcher } from "@/components/i18n/LocaleSwitcher";
import { useTranslations } from "@/components/i18n/LocaleProvider";


function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function isLinkActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export default function Navbar() {
  const { m } = useTranslations();
  const navLinks = [{ href: "/search", label: m.nav.buy },{ href: "/revenda", label: m.nav.resell },{ href: "/para-organizadores", label: m.nav.organizations },{ href: "/ajuda", label: m.nav.help }] as const;
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const clear = useAuthStore((s) => s.clear);

  async function handleLogout() {
    try {
      await logout(accessToken);
    } catch {
      // proceed regardless
    }
    clear();
    router.push("/login");
  }

  return (
    <>
      <header
        className="sticky top-0 z-50"
        style={{
          background: "oklch(0.14 0.008 300 / 0.88)",
          backdropFilter: "saturate(140%) blur(14px)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-6 px-6 sm:px-8" style={{ padding: "14px 28px" }}>
          <Link href="/" className="shrink-0">
            <LogoLockup height={22} />
          </Link>

          <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label={m.nav.mainNavigation}>
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  style={{
                    padding: "8px 14px",
                    fontSize: 13,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    color: active ? "var(--brand-magenta-text)" : "var(--fg-1)",
                    borderRadius: "var(--r-pill)",
                    transition: "color 0.15s, background 0.15s",
                    whiteSpace: "nowrap",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <LocaleSwitcher />
            <Link
              href="/cart"
              className="btn btn-ghost btn-sm"
              aria-label={m.nav.cart}
              style={{ width: 44, height: 44, padding: 0 }}
            >
              <Icon.cart size={18} />
            </Link>

            <div className="hidden items-center gap-2 md:flex">
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center justify-center"
                    title={user.name}
                    style={{
                      height: 44,
                      width: 44,
                      borderRadius: "var(--r-pill)",
                      background: "var(--bg-3)",
                      border: "1px solid var(--line)",
                      fontFamily: "var(--font-display)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--fg-0)",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {getInitials(user.name)}
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                    {m.nav.signOut}
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-ghost btn-sm">
                    {m.nav.signIn}
                  </Link>
                  <Link href="/cadastro" className="btn btn-primary btn-sm">
                    {m.nav.signUp}
                  </Link>
                </>
              )}
            </div>

            <Link
              href="/profile"
              className="btn btn-ghost btn-sm md:hidden"
              style={{ width: 44, height: 44, padding: 0 }}
              aria-label={m.nav.profile}
            >
              <Icon.user size={18} />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
