"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { logout } from "@/lib/auth-api";
import LogoLockup from "@/components/brand/LogoLockup";
import Icon from "@/components/ui/Icon";

const navLinks = [
  { href: "/", label: "Início" },
  { href: "/search", label: "Explorar" },
  { href: "/packages", label: "Cadeira cativa" },
  { href: "/revenda", label: "Revenda" },
  { href: "/tickets", label: "Meus Ingressos" },
] as const;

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
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const clear = useAuthStore((s) => s.clear);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [menuOpen]);

  async function handleLogout() {
    try {
      await logout(accessToken);
    } catch {
      // proceed regardless
    }
    clear();
    setMenuOpen(false);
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

          <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label="Principal">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    padding: "8px 14px",
                    fontSize: 13,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    color: active ? "var(--brand-magenta)" : "var(--fg-1)",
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
            <Link
              href="/cart"
              className="btn btn-ghost btn-sm"
              aria-label="Carrinho"
              style={{ padding: "0 10px" }}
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
                      height: 34,
                      width: 34,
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
                    Sair
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-ghost btn-sm">
                    Entrar
                  </Link>
                  <Link href="/cadastro" className="btn btn-primary btn-sm">
                    Criar conta
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm md:hidden"
              style={{ padding: "0 10px" }}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <Icon.close size={18} /> : <Icon.menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="fixed inset-0 z-40 flex flex-col md:hidden"
          aria-modal="true"
          role="dialog"
          aria-label="Menu de navegação"
          style={{ background: "var(--bg-0)", paddingTop: 64 }}
        >
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-6 py-6">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    padding: "14px 16px",
                    borderRadius: "var(--r-3)",
                    fontFamily: "var(--font-display)",
                    fontSize: 20,
                    fontWeight: 500,
                    letterSpacing: "0.02em",
                    textTransform: "uppercase",
                    color: active ? "var(--brand-magenta)" : "var(--fg-0)",
                    background: active ? "var(--brand-magenta-soft)" : "transparent",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="divider" style={{ margin: "16px 0" }} />

            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  style={{
                    padding: "14px 16px",
                    borderRadius: "var(--r-3)",
                    fontFamily: "var(--font-sans)",
                    fontSize: 15,
                    color: "var(--fg-0)",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <span
                    style={{
                      height: 36,
                      width: 36,
                      borderRadius: "var(--r-pill)",
                      background: "var(--bg-3)",
                      border: "1px solid var(--line)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "var(--font-display)",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {getInitials(user.name)}
                  </span>
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-ghost"
                  style={{ justifyContent: "flex-start", height: 48 }}
                >
                  Sair
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-3 pt-2">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="btn btn-secondary">
                  Entrar
                </Link>
                <Link href="/cadastro" onClick={() => setMenuOpen(false)} className="btn btn-primary">
                  Criar conta
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </>
  );
}
