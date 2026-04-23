"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui";
import LogoLockup from "@/components/brand/LogoLockup";
import LogoMark from "@/components/brand/LogoMark";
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
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    cpf?: string;
    password?: string;
    confirmPassword?: string;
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
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        background: "var(--bg-0)",
      }}
      className="login-grid"
    >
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
          style={{ position: "absolute", right: -40, bottom: -40, opacity: 0.08 }}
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
          <h1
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
            Futebol,
            <br />
            basquete,
            <br />
            vôlei e mais.
          </h1>
          <p
            style={{
              maxWidth: 420,
              fontSize: 15,
              color: "oklch(0.35 0.006 300)",
              marginTop: 24,
              lineHeight: 1.5,
            }}
          >
            Crie sua conta e garanta ingressos para os melhores eventos esportivos
            do Brasil.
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

      <div
        style={{
          padding: "64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div className="t-eyebrow">Cadastro</div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 48px)",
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
              margin: "0 0 32px",
            }}
          >
            Rápido e gratuito. Comece agora.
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
              placeholder="••••••••"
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
        </div>
      </div>
    </div>
  );
}
