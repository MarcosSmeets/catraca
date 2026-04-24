"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui";
import {
  PublicAuthSplitLayout,
  AuthBrandingLogin,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { login } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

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
    <PublicAuthSplitLayout
      left={<AuthBrandingLogin />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow">Público</div>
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
            Acesse com e-mail e senha.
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

            <div
              style={{
                marginTop: 24,
                paddingTop: 20,
                borderTop: "1px solid var(--line)",
                fontSize: 12,
                color: "var(--fg-2)",
              }}
            >
              Operador?{" "}
              <Link
                href="/admin/login"
                style={{
                  color: "var(--brand-magenta)",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Acesso admin
              </Link>
            </div>
          </form>
        </AuthFormInner>
      }
    />
  );
}
