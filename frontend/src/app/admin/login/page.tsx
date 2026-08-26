"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  PublicAuthSplitLayout,
  AuthBrandingAdminLogin,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { Icon } from "@/components/ui/Icon";
import { adminAuthLogin } from "@/lib/admin-auth-api";
import { useAdminAuthStore } from "@/store/admin-auth";
import { ApiError } from "@/lib/api";
import type { AdminUser } from "@/store/admin-auth";

export default function AdminLoginPage() {
  const { m } = useTranslations();
  const router = useRouter();
  const setAdminAuth = useAdminAuthStore((s) => s.setAdminAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; api?: string }>({});
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = m.admin.informeUmEMailValido;
    if (password.length < 6) next.password = m.admin.senhaDeveTerPeloMenos;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    setForbidden(false);
    try {
      const res = await adminAuthLogin(email, password);
      setAdminAuth(res.user as AdminUser, res.accessToken);
      router.replace("/admin");
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setForbidden(true);
      } else {
        const message = err instanceof ApiError ? err.message : m.admin.ocorreuUmErroTenteNovamente;
        setErrors({ api: message });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingAdminLogin />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Acesso restrito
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
            {m.admin.entrarNoAdmin}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 32px" }}>
            {m.admin.useSuasCredenciaisDeAdministrador}
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">E-mail</label>
              <input
                className="input"
                type="email"
                placeholder="admin@catraca.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <p style={errStyle}>{errors.email}</p>}
            </div>

            <div>
              <label className="field-label">{m.admin.senha}</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && <p style={errStyle}>{errors.password}</p>}
            </div>

            {forbidden && (
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  padding: "12px 14px",
                  background: "var(--danger-soft)",
                  color: "var(--danger)",
                  borderRadius: 10,
                  border: "1px solid oklch(0.66 0.21 25 / 0.3)",
                  fontSize: 13,
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "var(--danger)",
                    color: "white",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700 }}>!</span>
                </div>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{m.admin.semPermissao}</div>
                  {m.admin.estaContaNaoTemPermissao}
                </div>
              </div>
            )}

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
              {loading ? "Verificando…" : m.admin.entrarNoPainel}
              {!loading && <Icon.arrow size={16} />}
            </button>

            <div style={{ textAlign: "center", fontSize: 12, color: "var(--fg-2)", marginTop: 8 }}>
              <Link href="/login" style={{ color: "var(--fg-1)", textDecoration: "none" }}>
                {m.admin.voltarAoSite}
              </Link>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: "14px 16px",
                background: "var(--bg-1)",
                border: "1px solid var(--line)",
                borderRadius: 10,
                display: "flex",
                gap: 12,
                alignItems: "center",
              }}
            >
              <Icon.shield size={16} style={{ color: "var(--info)", flexShrink: 0 }} />
              <div style={{ fontSize: 11, color: "var(--fg-2)", lineHeight: 1.5 }}>
                {m.admin.acessoMonitoradoEAuditado2fa}
              </div>
            </div>
          </form>
        </AuthFormInner>
      }
    />
  );
}

const errStyle: React.CSSProperties = {
  fontSize: 12,
  color: "var(--danger)",
  margin: "6px 0 0",
};
