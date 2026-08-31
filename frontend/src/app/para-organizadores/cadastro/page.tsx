"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  PublicAuthSplitLayout,
  AuthBrandingOrganizerSignup,
  AuthFormInner,
} from "@/components/auth/PublicAuthSplitLayout";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Icon } from "@/components/ui/Icon";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { createOrganization } from "@/lib/organization-api";
import { formatCPF, formatDocument, slugFromName, validateCPF, validateDocument } from "@/lib/documents";
import { useCountries, useMarketCapabilities } from "@/lib/markets-api";
import { resolveApiError } from "@/lib/api-error";
import { useAuthStore } from "@/store/auth";
import { useAdminAuthStore, type AdminUser } from "@/store/admin-auth";
import type { Messages } from "@/lib/i18n";

/** Fallback for a market that declares no payout documents — the server accepts exactly these. */
const DEFAULT_PAYOUT_DOCUMENTS = ["cnpj", "cpf", "vat"];

function documentTypeLabel(type: string, m: Messages): string {
  if (type === "cnpj") return m.organizers.documentTypeCnpj;
  if (type === "cpf") return m.organizers.documentTypeCpf;
  if (type === "vat") return m.organizers.documentTypeVat;
  return type.toUpperCase();
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const neverChanges = () => () => {};

/**
 * True only after hydration. The form changes shape depending on who is asking,
 * and that answer lives in a persisted store the server cannot see: rendering
 * the owner block on the server would hydrate a signed-in person into a
 * "create an account" form.
 */
function useHydrated() {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false
  );
}

export default function CadastroOrganizacaoPage() {
  const { locale, m } = useTranslations();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const setAdminAuth = useAdminAuthStore((s) => s.setAdminAuth);
  const signedIn = hydrated && user !== null;

  const [orgName, setOrgName] = useState("");

  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [withPayout, setWithPayout] = useState(false);
  const [legalName, setLegalName] = useState("");
  const [document, setDocument] = useState("");

  const [errors, setErrors] = useState<{
    orgName?: string;
    ownerName?: string;
    email?: string;
    cpf?: string;
    password?: string;
    confirmPassword?: string;
    legalName?: string;
    document?: string;
    api?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const { data: countries, isLoading: countriesLoading, isError: countriesError } = useCountries();

  // Country, time zone and document type are answered by the market as soon as
  // it loads. Each is stored as "what the person picked" and falls back to the
  // market's answer, so nothing has to be copied into state after a fetch.
  const [countryChoice, setCountryChoice] = useState("");
  const suggestedCountry = locale === "pt-BR" ? "BR" : undefined;
  const defaultCountry = countries?.length
    ? (countries.some((country) => country.code === suggestedCountry) ? suggestedCountry! : countries[0].code)
    : "";
  const countryCode = countryChoice || defaultCountry;

  const { data: market } = useMarketCapabilities(countryCode);

  const [timeZoneChoice, setTimeZoneChoice] = useState("");
  const timeZones = market?.timeZones ?? [];
  const timeZone = timeZones.includes(timeZoneChoice) ? timeZoneChoice : (timeZones[0] ?? "");

  const [documentTypeChoice, setDocumentTypeChoice] = useState("");
  const payoutDocuments = market?.payoutDocuments.length ? market.payoutDocuments : DEFAULT_PAYOUT_DOCUMENTS;
  const documentType = payoutDocuments.includes(documentTypeChoice) ? documentTypeChoice : payoutDocuments[0];

  const cpfDocument = market?.documents.find((doc) => doc.type === "CPF");
  const requiresCpf = cpfDocument?.required ?? countryCode === "BR";
  const slug = useMemo(() => slugFromName(orgName), [orgName]);

  function handleCountryChange(next: string) {
    setCountryChoice(next);
    // Documents belong to the country that asked for them.
    setCpf("");
    setDocument("");
    setDocumentTypeChoice("");
    setTimeZoneChoice("");
    setErrors((current) => ({ ...current, cpf: undefined, document: undefined }));
  }

  function validate() {
    const next: typeof errors = {};
    if (orgName.trim().length < 2) next.orgName = m.organizers.orgNameRequired;
    if (!signedIn) {
      if (ownerName.trim().length < 2) next.ownerName = m.auth.nameRequiredFull;
      if (!validateEmail(email)) next.email = m.auth.invalidEmailShort;
      if (requiresCpf && !cpf.trim()) next.cpf = m.auth.cpfRequiredDot;
      else if (requiresCpf && !validateCPF(cpf)) next.cpf = m.auth.cpfInvalidDot;
      if (password.length < 8) next.password = m.auth.passwordMin8Sentence;
      if (confirmPassword !== password) next.confirmPassword = m.auth.passwordsDoNotMatchSentence;
    }
    if (withPayout) {
      if (legalName.trim().length < 2) next.legalName = m.organizers.legalNameRequired;
      if (!document.trim()) next.document = m.organizers.documentRequired;
      else if (!validateDocument(documentType, document)) next.document = m.organizers.documentInvalid;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const result = await createOrganization({
        organization: {
          name: orgName.trim(),
          countryCode,
          ...(timeZone ? { timeZone } : {}),
        },
        ...(signedIn
          ? {}
          : {
              owner: {
                name: ownerName.trim(),
                email: email.trim(),
                password,
                ...(requiresCpf ? { cpf: cpf.replace(/\D/g, "") } : {}),
                ...(phone.trim() ? { phone: phone.trim() } : {}),
              },
            }),
        ...(withPayout ? { payout: { legalName: legalName.trim(), documentType, document } } : {}),
      });

      // Both stores are updated: the token that comes back carries the admin
      // role the panel reads, while the marketplace token this browser still
      // holds says "user" with no tenant.
      setAuth(result.user, result.accessToken);
      setAdminAuth(result.user as unknown as AdminUser, result.accessToken);
      window.location.assign("/admin");
    } catch (err) {
      setErrors({ api: resolveApiError(err, m) });
      setLoading(false);
    }
  }

  // An account that already runs an organization has nothing to create here.
  if (signedIn && user?.organizationId) {
    return (
      <PublicAuthSplitLayout
        left={<AuthBrandingOrganizerSignup />}
        right={
          <AuthFormInner>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              {m.organizers.signupEyebrow}
            </div>
            <h2 style={titleStyle}>{m.organizers.alreadyHasOrganization}</h2>
            <Link href="/admin" className="btn btn-primary btn-lg" style={{ marginTop: 12 }}>
              {m.organizers.goToPanel} <Icon.arrow size={16} />
            </Link>
          </AuthFormInner>
        }
      />
    );
  }

  return (
    <PublicAuthSplitLayout
      left={<AuthBrandingOrganizerSignup />}
      right={
        <AuthFormInner>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            {m.organizers.signupEyebrow}
          </div>
          <h2 style={titleStyle}>{m.organizers.signupTitle}</h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 28px" }}>{m.organizers.signupIntro}</p>

          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 16 }}>
            <fieldset style={fieldsetStyle}>
              <legend className="field-label" style={legendStyle}>
                {m.organizers.orgSectionTitle}
              </legend>

              <div>
                <label className="field-label" htmlFor="org-name">
                  {m.organizers.orgNameLabel}
                </label>
                <input
                  id="org-name"
                  className="input"
                  value={orgName}
                  placeholder={m.organizers.orgNamePlaceholder}
                  autoComplete="organization"
                  onChange={(e) => setOrgName(e.target.value)}
                />
                {slug && (
                  <p style={{ fontSize: 12, color: "var(--fg-2)", margin: "6px 0 0" }}>
                    {m.organizers.orgAddressPreview}:{" "}
                    <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-1)" }}>/e/{slug}/events</span>
                  </p>
                )}
                {errors.orgName && <p style={errStyle}>{errors.orgName}</p>}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="field-label" htmlFor="org-country">
                    {m.auth.countryLabel}
                  </label>
                  <select
                    id="org-country"
                    className="input"
                    value={countryCode}
                    onChange={(e) => handleCountryChange(e.target.value)}
                  >
                    <option value="" disabled>
                      {countriesLoading ? "…" : m.auth.countryLabel}
                    </option>
                    {countries?.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  {countriesError && <p style={errStyle}>{m.auth.genericError}</p>}
                </div>

                <div>
                  <label className="field-label" htmlFor="org-timezone">
                    {m.organizers.timezoneLabel}
                  </label>
                  <select
                    id="org-timezone"
                    className="input"
                    value={timeZone}
                    disabled={timeZones.length === 0}
                    onChange={(e) => setTimeZoneChoice(e.target.value)}
                  >
                    {timeZones.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend className="field-label" style={legendStyle}>
                {m.organizers.ownerSectionTitle}
              </legend>

              {!hydrated && <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>{m.common.loading}</p>}

              {hydrated && signedIn && (
                <div>
                  <p style={{ margin: 0, fontSize: 14 }}>
                    {m.organizers.ownerSignedInAs} <strong>{user?.email}</strong>
                  </p>
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--fg-2)" }}>
                    {m.organizers.ownerSignedInNote}
                  </p>
                </div>
              )}

              {hydrated && !signedIn && (
                <>
                  <div>
                    <label className="field-label" htmlFor="owner-name">
                      {m.auth.nameLabel}
                    </label>
                    <input
                      id="owner-name"
                      className="input"
                      value={ownerName}
                      placeholder={m.auth.namePlaceholderSignup}
                      autoComplete="name"
                      onChange={(e) => setOwnerName(e.target.value)}
                    />
                    {errors.ownerName && <p style={errStyle}>{errors.ownerName}</p>}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: requiresCpf ? "1fr 1fr" : "1fr", gap: 12 }}>
                    <div>
                      <label className="field-label" htmlFor="owner-email">
                        {m.auth.emailLabel}
                      </label>
                      <input
                        id="owner-email"
                        className="input"
                        type="email"
                        value={email}
                        placeholder={m.auth.emailPlaceholder}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {errors.email && <p style={errStyle}>{errors.email}</p>}
                    </div>
                    {requiresCpf && (
                      <div>
                        <label className="field-label" htmlFor="owner-cpf">
                          CPF
                        </label>
                        <input
                          id="owner-cpf"
                          className="input"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="000.000.000-00"
                          value={cpf}
                          onChange={(e) => setCpf(formatCPF(e.target.value))}
                          style={{ fontFamily: "var(--font-mono)" }}
                        />
                        {errors.cpf && <p style={errStyle}>{errors.cpf}</p>}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="field-label" htmlFor="owner-phone">
                      {m.common.phone}
                    </label>
                    <input
                      id="owner-phone"
                      className="input"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="field-label" htmlFor="owner-password">
                      {m.auth.passwordLabel}
                    </label>
                    <input
                      id="owner-password"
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
                    <label className="field-label" htmlFor="owner-confirm">
                      {m.auth.confirmPasswordShort}
                    </label>
                    <input
                      id="owner-confirm"
                      className="input"
                      type="password"
                      placeholder="••••••••"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    {errors.confirmPassword && <p style={errStyle}>{errors.confirmPassword}</p>}
                  </div>
                </>
              )}
            </fieldset>

            <fieldset style={fieldsetStyle}>
              <legend className="field-label" style={legendStyle}>
                {m.organizers.payoutSectionTitle}{" "}
                <span className="badge badge-ghost" style={{ marginLeft: 6 }}>
                  {m.organizers.payoutOptional}
                </span>
              </legend>
              <p style={{ margin: 0, fontSize: 12, color: "var(--fg-2)" }}>{m.organizers.payoutIntro}</p>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
                <input type="checkbox" checked={withPayout} onChange={(e) => setWithPayout(e.target.checked)} />
                {m.organizers.payoutToggle}
              </label>

              {withPayout && (
                <>
                  <div>
                    <label className="field-label" htmlFor="payout-legal-name">
                      {m.organizers.legalNameLabel}
                    </label>
                    <input
                      id="payout-legal-name"
                      className="input"
                      value={legalName}
                      autoComplete="organization"
                      onChange={(e) => setLegalName(e.target.value)}
                    />
                    {errors.legalName && <p style={errStyle}>{errors.legalName}</p>}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 1fr) 2fr", gap: 12 }}>
                    <div>
                      <label className="field-label" htmlFor="payout-document-type">
                        {m.organizers.documentTypeLabel}
                      </label>
                      <select
                        id="payout-document-type"
                        className="input"
                        value={documentType}
                        onChange={(e) => {
                          setDocumentTypeChoice(e.target.value);
                          setDocument("");
                        }}
                      >
                        {payoutDocuments.map((type) => (
                          <option key={type} value={type}>
                            {documentTypeLabel(type, m)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="field-label" htmlFor="payout-document">
                        {m.organizers.documentLabel}
                      </label>
                      <input
                        id="payout-document"
                        className="input"
                        autoComplete="off"
                        value={document}
                        onChange={(e) => setDocument(formatDocument(documentType, e.target.value))}
                        style={{ fontFamily: "var(--font-mono)" }}
                      />
                      {errors.document && <p style={errStyle}>{errors.document}</p>}
                    </div>
                  </div>
                </>
              )}
            </fieldset>

            {errors.api && (
              <p role="alert" style={apiErrorStyle}>
                {errors.api}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={loading || !hydrated || countriesLoading || !countryCode}
            >
              {loading ? m.organizers.signupSubmitting : m.organizers.signupSubmit}
              {!loading && <Icon.arrow size={16} />}
            </button>

            <p style={{ fontSize: 12, color: "var(--fg-2)", textAlign: "center", margin: 0 }}>
              {m.organizers.signupTerms}{" "}
              <Link href="/termos" style={{ color: "var(--brand-magenta)", fontWeight: 600 }}>
                {m.ui.termos}
              </Link>
              .
            </p>

            {hydrated && !signedIn && (
              <p style={{ fontSize: 13, color: "var(--fg-1)", textAlign: "center", margin: 0 }}>
                {m.organizers.signupHasAccount}{" "}
                <Link href="/login" style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}>
                  {m.organizers.signupSignIn}
                </Link>
              </p>
            )}

            <p style={{ fontSize: 13, color: "var(--fg-2)", textAlign: "center", margin: 0 }}>
              {m.organizers.talkToUsInstead}{" "}
              <Link
                href="/para-organizadores#contato"
                style={{ color: "var(--brand-magenta)", fontWeight: 700, textDecoration: "none" }}
              >
                {m.organizers.contactTitle}
              </Link>
            </p>
          </form>
        </AuthFormInner>
      }
    />
  );
}

const titleStyle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: "clamp(32px, 4.4vw, 46px)",
  textTransform: "uppercase",
  letterSpacing: "0.02em",
  fontWeight: 500,
  margin: "10px 0 8px",
  lineHeight: 0.95,
};

const fieldsetStyle: React.CSSProperties = {
  border: 0,
  padding: 0,
  margin: 0,
  display: "grid",
  gap: 14,
};

const legendStyle: React.CSSProperties = {
  padding: 0,
  marginBottom: 2,
};

const errStyle: React.CSSProperties = {
  fontSize: 12,
  color: "var(--danger)",
  margin: "6px 0 0",
};

const apiErrorStyle: React.CSSProperties = {
  fontSize: 13,
  color: "var(--danger)",
  background: "var(--danger-soft)",
  border: "1px solid oklch(0.66 0.21 25 / 0.3)",
  padding: "10px 14px",
  borderRadius: 8,
  margin: 0,
};
