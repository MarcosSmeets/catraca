"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PublicAuthSplitLayout,
  AuthBrandingSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Icon } from "@/components/ui/Icon";
import { refreshToken, register } from "@/lib/auth-api";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/api";
import { useCountries, useMarketCapabilities } from "@/lib/markets-api";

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
  const { locale, m } = useTranslations();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [referralCode, setReferralCode] = useState<string | undefined>(undefined);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.trim());
  }, [searchParams]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const { data: countries, isLoading: countriesLoading, isError: countriesError } = useCountries();
  const [countryCode, setCountryCode] = useState("");
  const { data: marketCapabilities } = useMarketCapabilities(countryCode);
  const cpfDocument = marketCapabilities?.documents.find((document) => document.type === "CPF");
  const requiresCpf = cpfDocument?.required ?? countryCode === "BR";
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

  useEffect(() => {
    if (countryCode || !countries?.length) return;
    const suggested = locale === "pt-BR" ? "BR" : undefined;
    setCountryCode(countries.some((country) => country.code === suggested) ? suggested! : countries[0].code);
  }, [countries, countryCode, locale]);

  function validate() {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = m.auth.nameRequiredFull;
    if (!validateEmail(email)) next.email = m.auth.invalidEmailShort;
    if (!countryCode) next.api = m.auth.countryLabel;
    if (requiresCpf && !cpf.trim()) next.cpf = m.auth.cpfRequiredDot;
    else if (requiresCpf && !validateCPF(cpf)) next.cpf = m.auth.cpfInvalidDot;
    if (password.length < 8) next.password = m.auth.passwordMin8Sentence;
    if (confirmPassword !== password) next.confirmPassword = m.auth.passwordsDoNotMatchSentence;
    if (!acceptedTerms) next.terms = m.auth.mustAcceptTerms;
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
        cpf: requiresCpf ? cpf.replace(/\D/g, "") : undefined,
        countryCode,
        ...(referralCode ? { referralCode } : {}),
      });
      const session = await refreshToken();
      setAuth(res.user, session.accessToken);
      window.location.assign("/cadastro/esportes");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : m.auth.genericError;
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
            Passo 1 de 3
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
            {m.auth.createAccount}
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px" }}>
            {m.auth.signupFast}
          </p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">{m.auth.nameLabel}</label>
              <input
                className="input"
                type="text"
                placeholder={m.auth.namePlaceholderSignup}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <p style={errStyle}>{errors.name}</p>}
            </div>

            <div>
              <label className="field-label" htmlFor="signup-country">
                {m.auth.countryLabel}
              </label>
              <select
                id="signup-country"
                className="input"
                value={countryCode}
                onChange={(event) => {
                  const next = event.target.value;
                  setCountryCode(next);
                  setCpf("");
                  setErrors((current) => ({ ...current, cpf: undefined }));
                }}
              >
                <option value="" disabled>{countriesLoading ? "…" : m.auth.countryLabel}</option>
                {countries?.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
              </select>
              {countriesError && <p style={errStyle}>{m.auth.genericError}</p>}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: requiresCpf ? "1fr 1fr" : "1fr", gap: 12 }}>
              <div>
                <label className="field-label">E-mail</label>
                <input
                  className="input"
                  type="email"
                  placeholder={m.auth.emailPlaceholder}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && <p style={errStyle}>{errors.email}</p>}
              </div>
              {requiresCpf && <div>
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
              </div>}
            </div>

            <div>
              <label className="field-label">{m.auth.passwordLabel}</label>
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
              <label className="field-label">{m.auth.confirmPasswordShort}</label>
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
                  {m.ui.termos}
                </Link>{" "}
                e com a{" "}
                <Link href="/privacidade" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                  {m.auth.privacyPolicy}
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
              disabled={loading || countriesLoading || countriesError || !countryCode}
            >
              {loading ? m.auth.creatingAccount : m.auth.createAccount}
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
              {m.auth.hasAccountShort}{" "}
              <Link
                href="/login"
                style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}
              >
                {m.auth.signInLink}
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
