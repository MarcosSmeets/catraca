"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Input } from "@/components/ui";
import { adminAuthLogin } from "@/lib/admin-auth-api";
import { useAdminAuthStore } from "@/store/admin-auth";
import { ApiError } from "@/lib/api";
import type { AdminUser } from "@/store/admin-auth";

function ShieldGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const setAdminAuth = useAdminAuthStore((s) => s.setAdminAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; api?: string }>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Informe um e-mail válido.";
    if (password.length < 6) next.password = "Senha deve ter pelo menos 6 caracteres.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const res = await adminAuthLogin(email, password);
      setAdminAuth(res.user as AdminUser, res.accessToken);
      router.replace("/admin");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.status === 403
            ? "Esta conta não tem permissão de acesso ao painel admin."
            : err.message
          : "Ocorreu um erro. Tente novamente.";
      setErrors({ api: message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 32,
        background:
          "radial-gradient(800px 400px at 50% -20%, oklch(0.64 0.22 5 / 0.12), transparent 70%), var(--bg-0)",
      }}
    >
      <div className="card" style={{ width: "100%", maxWidth: 400, padding: 32 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
          <span
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "var(--brand-magenta-soft)",
              display: "grid",
              placeItems: "center",
              color: "var(--brand-magenta)",
            }}
          >
            <ShieldGlyph size={28} />
          </span>
        </div>
        <div className="t-eyebrow" style={{ textAlign: "center" }}>
          Área restrita
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 36,
            textTransform: "uppercase",
            textAlign: "center",
            margin: "8px 0 8px",
            fontWeight: 500,
            lineHeight: 1,
          }}
        >
          Admin
        </h2>
        <p
          style={{
            color: "var(--fg-2)",
            fontSize: 13,
            textAlign: "center",
            marginBottom: 24,
            lineHeight: 1.45,
          }}
        >
          Operadores de organização e suporte Catraca. Use suas credenciais de administrador ou organizador.
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input
            label="E-mail corporativo"
            type="email"
            placeholder="admin@catraca.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            autoComplete="email"
          />

          <Input
            label="Senha"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            autoComplete="current-password"
          />

          {errors.api && (
            <div
              style={{
                fontSize: 13,
                color: "var(--danger-soft)",
                backgroundColor: "oklch(0.66 0.21 25 / 0.08)",
                border: "1px solid oklch(0.66 0.21 25 / 0.25)",
                padding: "10px 14px",
                borderRadius: "var(--r-3)",
              }}
            >
              {errors.api}
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
            {loading ? "Verificando…" : "Entrar"}
          </Button>

          <Link
            href="/login"
            className="btn btn-ghost btn-sm"
            style={{ width: "100%", textAlign: "center", textDecoration: "none" }}
          >
            ← Voltar ao login público
          </Link>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: 12,
            color: "var(--fg-2)",
            marginTop: 20,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          <Link href="/" style={{ color: "var(--fg-1)", textDecoration: "none" }}>
            ← Voltar ao site
          </Link>
        </p>
      </div>
    </div>
  );
}
