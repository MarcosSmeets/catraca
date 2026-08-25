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
import { ApiError } from "@/lib/api";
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
  const { locale } = useTranslations(); const en = locale === "en";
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
      setNotice(en ? "Your account was signed in on another device. Sign in again to continue." : "Sua conta foi conectada em outro aparelho. Entre novamente para continuar.");
    } else if (searchParams?.get("reason") === "session_missing") {
      clear();
      setNotice(en ? "Your session ended. Sign in again to continue." : "Sua sessão terminou. Entre novamente para continuar.");
    }
  }, [clear, en, searchParams]);

  function validate() {
    const next: typeof errors = {};
    if (!validateEmail(email)) next.email = en ? "Enter a valid email address." : "Informe um e-mail válido.";
    if (password.length < 6) next.password = en ? "Password must contain at least 6 characters." : "A senha deve ter pelo menos 6 caracteres.";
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
      const message = err instanceof ApiError ? err.message : en ? "Something went wrong. Try again." : "Ocorreu um erro. Tente novamente.";
      setErrors({ api: message });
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
            {en ? "Account access" : "Acesso"}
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
            {en ? "Sign in" : "Entrar"}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 32px" }}>
            {en ? "Welcome back. Access your account." : "Bem-vindo de volta. Acesse sua conta."}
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
              <label className="field-label">E-mail</label>
              <div style={{ position: "relative" }}>
                <Icon.user
                  size={16}
                  style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
                />
                <input
                  className="input"
                  type="email"
                  placeholder="voce@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: 40 }}
                />
              </div>
              {errors.email && <p style={authErrorStyle}>{errors.email}</p>}
            </div>

            <div>
              <label className="field-label">{en ? "Password" : "Senha"}</label>
              <div style={{ position: "relative" }}>
                <Icon.lock
                  size={16}
                  style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
                />
                <input
                  className="input"
                  type="password"
                  placeholder="••••••••"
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
                {en ? "Forgot my password →" : "Esqueci minha senha →"}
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
              {loading ? (en ? "Signing in…" : "Entrando…") : (en ? "Sign in" : "Entrar")}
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
              {en ? "Don't have an account? " : "Não tem uma conta? "}
              <Link
                href="/cadastro"
                style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}
              >
                {en ? "Create account →" : "Criar conta →"}
              </Link>
            </div>

            <div style={{ textAlign: "center", fontSize: 12, color: "var(--fg-2)" }}>
              {en ? "Operator? " : "Operador? "}
              <Link
                href="/admin/login"
                style={{ color: "var(--brand-magenta)", fontWeight: 600, textDecoration: "none" }}
              >
                {en ? "Admin access" : "Acesso admin"}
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
