"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingLogin,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { Icon } from "@/components/ui/Icon";
import { login, refreshToken } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { resolveApiError } from "@/lib/api-error";
import { useTranslations } from "@/components/i18n/LocaleProvider";

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function safeRedirectPath(raw: string | null): string | null {
  if (!raw || raw.length < 2) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export default function LoginPage() {
  const { m } = useTranslations();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const clear = useAuthStore((s) => s.clear);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; api?: string }>({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams?.get("reason") === "other_device") {
      setNotice(m.auth.noticeOtherDevice);
    } else if (searchParams?.get("reason") === "session_missing") {
      clear();
      setNotice(m.auth.noticeSessionEnded);
    }
  }, [clear, m, searchParams]);

  function validate() {
    const next: typeof errors = {};
    if (!validateEmail(email)) next.email = m.auth.invalidEmail;
    if (password.length < 6) next.password = m.auth.passwordTooShort;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const res = await login({ email, password });
      const session = await refreshToken();
      setAuth(res.user, session.accessToken);
      const redirect = safeRedirectPath(
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null,
      );
      window.location.assign(redirect ?? "/");
    } catch (err) {
      setErrors({ api: resolveApiError(err, m) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingLogin />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            {m.auth.loginEyebrow}
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(40px, 5vw, 56px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "10px 0 8px",
              lineHeight: 0.95,
            }}
          >
            {m.auth.loginTitle}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 32px" }}>
            {m.auth.loginSubtitle}
          </p>

          {notice && (
            <p
              style={{
                fontSize: 13,
                color: "var(--fg-0)",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                padding: "10px 14px",
                borderRadius: 8,
                margin: "0 0 18px",
              }}
            >
              {notice}
            </p>
          )}
          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 18 }}>
            <div>
              <label className="field-label">{m.auth.emailLabel}</label>
              <div style={{ position: "relative" }}>
                <Icon.user
                  size={16}
                  style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
                />
                <input
                  className="input"
                  type="email"
                  placeholder={m.auth.emailPlaceholder}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: 40 }}
                />
              </div>
              {errors.email && <p style={authErrorStyle}>{errors.email}</p>}
            </div>

            <div>
              <label className="field-label">{m.auth.passwordLabel}</label>
              <div style={{ position: "relative" }}>
                <Icon.lock
                  size={16}
                  style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
                />
                <input
                  className="input"
                  type="password"
                  placeholder={m.auth.passwordPlaceholder}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: 40 }}
                />
              </div>
              <Link
                href="/esqueci-senha"
                style={{
                  display: "block",
                  textAlign: "right",
                  fontSize: 12,
                  color: "var(--brand-magenta)",
                  marginTop: 10,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                {m.auth.forgotPassword}
              </Link>
              {errors.password && <p style={authErrorStyle}>{errors.password}</p>}
            </div>

            {errors.api && (
              <p
                style={{
                  fontSize: 13,
                  color: "var(--danger)",
                  background: "var(--danger-soft)",
                  border: "1px solid oklch(0.66 0.21 25 / 0.3)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  margin: 0,
                }}
              >
                {errors.api}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={loading}
            >
              {loading ? m.auth.signingIn : m.auth.loginTitle}
              {!loading && <Icon.arrow size={16} />}
            </button>

            <div
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "var(--fg-1)",
                marginTop: 14,
                paddingTop: 20,
                borderTop: "1px solid var(--line)",
              }}
            >
              {m.auth.noAccount}
              <Link
                href="/cadastro"
                style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}
              >
                {m.auth.createAccountLink}
              </Link>
            </div>

            <div style={{ textAlign: "center", fontSize: 12, color: "var(--fg-2)" }}>
              {m.auth.operatorPrompt}
              <Link
                href="/admin/login"
                style={{ color: "var(--brand-magenta)", fontWeight: 600, textDecoration: "none" }}
              >
                {m.auth.adminAccess}
              </Link>
            </div>
          </form>
        </AuthFormInner>
      }
    />
  );
}

const authErrorStyle: React.CSSProperties = {
  fontSize: 12,
  color: "var(--danger)",
  margin: "6px 0 0",
};
