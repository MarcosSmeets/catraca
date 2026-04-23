"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui";
import LogoLockup from "@/components/brand/LogoLockup";
import LogoMark from "@/components/brand/LogoMark";
import { login } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";
import { formatMarketingNonFootballLeaguesSpan } from "@/lib/public-discovery-filters";

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function safeRedirectPath(raw: string | null): string | null {
  if (!raw || raw.length < 2) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    api?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!validateEmail(email)) next.email = "Informe um e-mail válido.";
    if (password.length < 6)
      next.password = "A senha deve ter pelo menos 6 caracteres.";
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
      setAuth(res.user, res.accessToken);
      const redirect = safeRedirectPath(
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null,
      );
      router.push(redirect ?? "/");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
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
        gridTemplateColumns: "1fr 1fr",
        background: "var(--bg-0)",
      }}
      className="login-grid"
    >
      {/* Left branding */}
      <div
        style={{
          position: "relative",
          background:
            "linear-gradient(180deg, oklch(0.94 0.008 300) 0%, oklch(0.88 0.01 20) 100%)",
          color: "oklch(0.15 0.006 300)",
          padding: 64,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
        className="login-left"
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(135deg, oklch(0.58 0.22 5 / 0.05) 0 2px, transparent 2px 18px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -40,
            bottom: -40,
            opacity: 0.08,
          }}
        >
          <LogoMark
            size={440}
            color="oklch(0.15 0.006 300)"
            accent="oklch(0.58 0.22 5)"
          />
        </div>
        <div style={{ position: "relative" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <LogoLockup
              height={30}
              color="oklch(0.15 0.006 300)"
              accent="oklch(0.58 0.22 5)"
            />
          </Link>
        </div>
        <div style={{ position: "relative" }}>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(48px, 6vw, 72px)",
              textTransform: "uppercase",
              letterSpacing: "0.01em",
              margin: 0,
              lineHeight: 0.9,
              fontWeight: 500,
            }}
          >
            Seu ingresso,
            <br />
            na palma
            <br />
            da mão.
          </h2>
          <p
            style={{
              maxWidth: 420,
              fontSize: 15,
              color: "oklch(0.35 0.006 300)",
              marginTop: 24,
              lineHeight: 1.5,
            }}
          >
            Do Brasileirão à Série D, {formatMarketingNonFootballLeaguesSpan()} —
            ingressos para todos os torcedores, de todos os clubes.
          </p>
        </div>
        <div
          style={{
            position: "relative",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "oklch(0.5 0 0)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          © {new Date().getFullYear()} Catraca. Todos os direitos reservados.
        </div>
      </div>

      {/* Right form */}
      <div
        style={{
          padding: "96px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
        className="login-right"
      >
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div className="t-eyebrow">Acesso</div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(40px, 5vw, 56px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "8px 0 8px",
              lineHeight: 1,
            }}
          >
            Entrar
          </h2>
          <p
            style={{
              color: "var(--fg-1)",
              fontSize: 14,
              margin: "0 0 32px",
            }}
          >
            Bem-vindo de volta. Acesse sua conta.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: "grid", gap: 18 }}
          >
            <Input
              label="E-mail"
              type="email"
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
            />

            <div>
              <Input
                label="Senha"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                autoComplete="current-password"
              />
              <Link
                href="/esqueci-senha"
                style={{
                  display: "block",
                  textAlign: "right",
                  fontSize: 12,
                  color: "var(--brand-magenta)",
                  marginTop: 8,
                  textDecoration: "none",
                }}
              >
                Esqueci minha senha
              </Link>
            </div>

            {errors.api && (
              <p
                style={{
                  fontSize: 13,
                  color: "var(--danger-soft)",
                  background: "oklch(0.64 0.22 25 / 0.08)",
                  border: "1px solid oklch(0.64 0.22 25 / 0.25)",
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
              {loading ? "Entrando…" : "Entrar"}
            </button>

            <div
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "var(--fg-1)",
                marginTop: 12,
              }}
            >
              Não tem uma conta?{" "}
              <Link
                href="/cadastro"
                style={{
                  color: "var(--brand-magenta)",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Criar conta
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
