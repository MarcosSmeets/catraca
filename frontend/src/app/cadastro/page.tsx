"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { register } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function validateCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(digits[10]);
}

export default function CadastroPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    cpf?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
    api?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Informe seu nome completo.";
    if (!validateEmail(email)) next.email = "Informe um e-mail válido.";
    if (!cpf.trim()) {
      next.cpf = "CPF obrigatório.";
    } else if (!validateCPF(cpf)) {
      next.cpf = "CPF inválido.";
    }
    if (password.length < 8) next.password = "A senha deve ter pelo menos 8 caracteres.";
    if (confirmPassword !== password) next.confirmPassword = "As senhas não coincidem.";
    if (!acceptedTerms) next.terms = "Você precisa aceitar os termos para continuar.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const res = await register({ name: name.trim(), email, password, cpf: cpf.replace(/\D/g, "") });
      setAuth(res.user, res.accessToken);
      router.push("/");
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
      left={<AuthBrandingSignup />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow">Cadastro</div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "8px 0 8px",
              lineHeight: 1,
            }}
          >
            Criar conta
          </h2>
          <p
            style={{
              color: "var(--fg-1)",
              fontSize: 14,
              margin: "0 0 28px",
            }}
          >
            Leva menos de um minuto.
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <Input
              label="Nome completo"
              type="text"
              placeholder="João Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              autoComplete="name"
            />

            <Input
              label="E-mail"
              type="email"
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
            />

            <Input
              label="CPF"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(formatCPF(e.target.value))}
              error={errors.cpf}
              inputMode="numeric"
              autoComplete="off"
            />

            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="new-password"
            />

            <Input
              label="Confirmar senha"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              autoComplete="new-password"
            />

            <label
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                fontSize: 13,
                color: "var(--fg-1)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (e.target.checked) setErrors((er) => ({ ...er, terms: undefined }));
                }}
                style={{ marginTop: 3, accentColor: "var(--brand-magenta)" }}
              />
              <span>
                Li e aceito os{" "}
                <Link href="/termos" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                  Termos
                </Link>{" "}
                e a{" "}
                <Link href="/privacidade" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                  Política de privacidade
                </Link>
                .
              </span>
            </label>
            {errors.terms && (
              <p style={{ fontSize: 12, color: "var(--danger-soft)", margin: 0 }}>{errors.terms}</p>
            )}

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
              {loading ? "Criando conta…" : "Criar conta"}
            </button>

            <div
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "var(--fg-1)",
                marginTop: 12,
              }}
            >
              Já tem uma conta?{" "}
              <Link
                href="/login"
                style={{
                  color: "var(--brand-magenta)",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Entrar
              </Link>
            </div>
          </form>
        </AuthFormInner>
      }
    />
  );
}
