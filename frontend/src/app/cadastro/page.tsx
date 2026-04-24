"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { SportFavoriteGrid } from "@/components/auth/SportFavoriteGrid";
import { Icon } from "@/components/ui/Icon";
import { register } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { useSaveFavoriteSports } from "@/lib/favorite-sports-api";
import type { SportKey } from "@/lib/sports";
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
  return (
    <Suspense fallback={null}>
      <CadastroForm />
    </Suspense>
  );
}

function CadastroForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const saveFavorites = useSaveFavoriteSports();
  const [referralCode, setReferralCode] = useState<string | undefined>(undefined);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.trim());
  }, [searchParams]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [favoriteSports, setFavoriteSports] = useState<SportKey[]>([]);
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

  function toggleSport(sp: SportKey) {
    setFavoriteSports((prev) => (prev.includes(sp) ? prev.filter((s) => s !== sp) : [...prev, sp]));
  }

  function validate() {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Informe seu nome completo.";
    if (!validateEmail(email)) next.email = "Informe um e-mail válido.";
    if (!cpf.trim()) next.cpf = "CPF obrigatório.";
    else if (!validateCPF(cpf)) next.cpf = "CPF inválido.";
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
      const res = await register({
        name: name.trim(),
        email,
        password,
        cpf: cpf.replace(/\D/g, ""),
        ...(referralCode ? { referralCode } : {}),
      });
      setAuth(res.user, res.accessToken);
      // Best-effort save of favorite sports — non-blocking failure.
      if (favoriteSports.length > 0) {
        saveFavorites.mutate(favoriteSports);
      }
      router.push("/cadastro/verificar");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Ocorreu um erro. Tente novamente.";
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
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Cadastro
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "10px 0 8px",
              lineHeight: 0.95,
            }}
          >
            Criar conta
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px" }}>
            Rápido e gratuito. Comece agora.
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">Nome completo</label>
              <input
                className="input"
                type="text"
                placeholder="João Silva"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <p style={errStyle}>{errors.name}</p>}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label className="field-label">E-mail</label>
                <input
                  className="input"
                  type="email"
                  placeholder="voce@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && <p style={errStyle}>{errors.email}</p>}
              </div>
              <div>
                <label className="field-label">CPF</label>
                <input
                  className="input"
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  autoComplete="off"
                  value={cpf}
                  onChange={(e) => setCpf(formatCPF(e.target.value))}
                  style={{ fontFamily: "var(--font-mono)" }}
                />
                {errors.cpf && <p style={errStyle}>{errors.cpf}</p>}
              </div>
            </div>

            <div>
              <label className="field-label">Senha</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <PasswordStrength password={password} />
              {errors.password && <p style={errStyle}>{errors.password}</p>}
            </div>

            <div>
              <label className="field-label">Confirmar senha</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && <p style={errStyle}>{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="field-label">
                Esportes favoritos{" "}
                <span style={{ color: "var(--fg-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>
                  (opcional)
                </span>
              </label>
              <SportFavoriteGrid selected={favoriteSports} onToggle={toggleSport} />
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                fontSize: 12,
                color: "var(--fg-1)",
                lineHeight: 1.5,
                cursor: "pointer",
                marginTop: 4,
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  background: acceptedTerms ? "var(--brand-magenta)" : "var(--bg-3)",
                  border: acceptedTerms ? "0" : "1px solid var(--line-strong)",
                  borderRadius: 4,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  marginTop: 2,
                  transition: "background .15s",
                }}
                aria-hidden
              >
                {acceptedTerms && <Icon.check size={11} stroke={3} style={{ color: "white" }} />}
              </span>
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (e.target.checked) setErrors((er) => ({ ...er, terms: undefined }));
                }}
                style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
              />
              <span>
                Concordo com os{" "}
                <Link href="/termos" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                  Termos
                </Link>{" "}
                e com a{" "}
                <Link href="/privacidade" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                  Política de Privacidade
                </Link>
                .
              </span>
            </label>
            {errors.terms && <p style={errStyle}>{errors.terms}</p>}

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
              {loading ? "Criando conta…" : "Criar conta"}
              {!loading && <Icon.arrow size={16} />}
            </button>

            <div
              style={{
                textAlign: "center",
                fontSize: 13,
                color: "var(--fg-1)",
                marginTop: 4,
              }}
            >
              Já tem uma conta?{" "}
              <Link
                href="/login"
                style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}
              >
                Entrar →
              </Link>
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
