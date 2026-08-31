"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import Icon from "@/components/ui/Icon";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { resolveApiError } from "@/lib/api-error";
import { adminAuthSession } from "@/lib/admin-auth-api";
import { logout } from "@/lib/auth-api";
import { useAdminAuthStore } from "@/store/admin-auth";
import { useAuthStore, type AuthUser } from "@/store/auth";

const OPERATOR_ROLES = new Set<AuthUser["role"]>([
  "admin",
  "organizer",
  "staff",
  "platform_admin",
]);

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const itemStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  width: "100%",
  padding: "10px 14px",
  fontSize: 14,
  fontWeight: 500,
  color: "var(--fg-1)",
  background: "transparent",
  border: "none",
  textAlign: "left",
  cursor: "pointer",
  textDecoration: "none",
};

/**
 * The single account control in the header, at every viewport width.
 *
 * Deliberately built from inline styles instead of the shared `.btn` class:
 * `globals.css` defines `.btn` outside any `@layer`, so it outranks Tailwind's
 * layered utilities and a responsive `md:hidden` on a `.btn` element silently
 * does nothing. That is what produced two profile icons on desktop. Keeping this
 * component free of `.btn` makes the single-control guarantee structural rather
 * than dependent on a media query that cannot win.
 */
export default function ProfileMenu() {
  const { m } = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const clear = useAuthStore((s) => s.clear);
  const setAdminAuth = useAdminAuthStore((s) => s.setAdminAuth);

  const [open, setOpen] = useState(false);
  const [openingPanel, setOpeningPanel] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Close on outside click and on Escape, returning focus to the trigger so
  // keyboard users are not dropped at the top of the document.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) close();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  // A menu left open across a navigation would hover over the new page.
  useEffect(close, [pathname, close]);

  async function handleLogout() {
    close();
    try {
      await logout(accessToken);
    } catch {
      // The local session is cleared either way.
    }
    clear();
    useAdminAuthStore.getState().clear();
    router.push("/login");
  }

  // The admin cookie has to exist before the browser asks for /admin, or the
  // Next proxy bounces the request to /admin/login. Hence a button, not a link.
  async function handleOpenPanel() {
    setOpeningPanel(true);
    try {
      const session = await adminAuthSession();
      setAdminAuth(session.user, session.accessToken);
      close();
      router.push("/admin");
    } catch (err) {
      toast.error(resolveApiError(err, m));
    } finally {
      setOpeningPanel(false);
    }
  }

  const isOperator = user != null && OPERATOR_ROLES.has(user.role);

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <button
        ref={triggerRef}
        type="button"
        data-testid="profile-menu-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={m.nav.accountMenu}
        title={user?.name}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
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
          cursor: "pointer",
        }}
      >
        {user ? getInitials(user.name) : <Icon.user size={18} />}
      </button>

      {open && (
        <div
          id="profile-menu"
          role="menu"
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 8px)",
            minWidth: 224,
            padding: "6px 0",
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-3)",
            overflow: "hidden",
            zIndex: 60,
          }}
        >
          {user ? (
            <>
              <div
                style={{
                  padding: "10px 14px 12px",
                  borderBottom: "1px solid var(--line)",
                  marginBottom: 4,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--fg-0)" }}>
                  {user.name}
                </div>
                <div style={{ fontSize: 12, color: "var(--fg-2)" }}>{user.email}</div>
              </div>

              <Link href="/profile" role="menuitem" style={itemStyle} onClick={close}>
                <Icon.user size={16} />
                {m.nav.profile}
              </Link>
              <Link href="/tickets" role="menuitem" style={itemStyle} onClick={close}>
                <Icon.ticket size={16} />
                {m.nav.tickets}
              </Link>

              {isOperator && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleOpenPanel}
                  disabled={openingPanel}
                  style={{ ...itemStyle, color: "var(--fg-0)" }}
                >
                  <Icon.shield size={16} />
                  {openingPanel ? m.nav.openingPanel : m.nav.organizerPanel}
                </button>
              )}

              <div
                style={{
                  borderTop: "1px solid var(--line)",
                  margin: "4px 0",
                }}
              />
              <button type="button" role="menuitem" onClick={handleLogout} style={itemStyle}>
                {m.nav.signOut}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" role="menuitem" style={itemStyle} onClick={close}>
                {m.nav.signIn}
              </Link>
              <Link
                href="/cadastro"
                role="menuitem"
                style={{ ...itemStyle, color: "var(--fg-0)" }}
                onClick={close}
              >
                {m.nav.signUp}
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
