"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useAdminAuthStore } from "@/store/admin-auth";
import {
  useMyOrganization,
  useUpdateMyOrganization,
  useUpdatePayoutProfile,
  type OrganizationSummary,
  type PayoutProfile,
} from "@/lib/organization-api";
import { useMarketCapabilities } from "@/lib/markets-api";
import { formatDocument, validateDocument } from "@/lib/documents";
import { resolveApiError } from "@/lib/api-error";
import type { Messages } from "@/lib/i18n";

/** Fallback for a market that declares no payout documents — the server accepts exactly these. */
const DEFAULT_PAYOUT_DOCUMENTS = ["cnpj", "cpf", "vat"];

function documentTypeLabel(type: string, m: Messages): string {
  if (type === "cnpj") return m.admin.documentoTipoCnpj;
  if (type === "cpf") return m.admin.documentoTipoCpf;
  if (type === "vat") return m.admin.documentoTipoVat;
  return type.toUpperCase();
}

function payoutStatusBadge(payout: PayoutProfile, m: Messages) {
  if (payout.status === "complete") {
    return <span className="badge badge-success">{m.admin.recebimentoCompleto}</span>;
  }
  if (payout.status === "rejected") {
    return <span className="badge badge-danger">{m.admin.recebimentoRejeitado}</span>;
  }
  return <span className="badge badge-warn">{m.admin.recebimentoPendente}</span>;
}

export default function AdminOrganizacaoPage() {
  const { m } = useTranslations();
  const role = useAdminAuthStore((s) => s.adminUser?.role);
  const organizationId = useAdminAuthStore((s) => s.adminUser?.organizationId ?? null);

  const scoped = (role === "admin" || role === "organizer") && !!organizationId;
  const { data, isLoading, isError, refetch } = useMyOrganization(scoped);

  if (role === "platform_admin") {
    return (
      <div>
        <div className="admin-page-header">
          <h1 className="admin-page-header__title">{m.admin.organizacao}</h1>
        </div>
        <p style={{ color: "var(--fg-2)" }}>
          {m.admin.organizacaoSoParaTenants}{" "}
          <Link href="/admin/organizacoes" style={{ color: "var(--brand-magenta)" }}>
            {m.admin.organizacoes}
          </Link>
          .
        </p>
      </div>
    );
  }

  if (!scoped) {
    return (
      <div>
        <div className="admin-page-header">
          <h1 className="admin-page-header__title">{m.admin.organizacao}</h1>
        </div>
        <p style={{ color: "var(--fg-2)" }}>{m.admin.suaContaNaoEstaVinculada}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">{m.admin.suaOrganizacao}</p>
          <h1 className="admin-page-header__title">{m.admin.organizacao}</h1>
          <p style={{ color: "var(--fg-2)", margin: 0 }}>{m.admin.organizacaoIntro}</p>
        </div>
      </div>

      {isLoading && <p role="status">{m.admin.carregando}</p>}

      {isError && (
        <div role="alert" className="card" style={{ padding: 20, display: "grid", gap: 12, justifyItems: "start" }}>
          <p style={{ margin: 0 }}>{m.admin.naoFoiPossivelCarregarAOrganizacao}</p>
          <button className="btn btn-secondary" type="button" onClick={() => void refetch()}>
            {m.admin.tentarNovamente}
          </button>
        </div>
      )}

      {data && (
        <div style={{ display: "grid", gap: 24 }}>
          {/* Both cards hold drafts of server values. Keying them on those values
              remounts the form when the server answer changes, which is what
              keeps a stale draft from sitting in the inputs after a save. */}
          <OrganizationDetailsCard
            key={`${data.organization.name}|${data.organization.timeZone}`}
            organization={data.organization}
          />
          <PayoutCard
            key={`${data.payout.status}|${data.payout.legalName}|${data.payout.documentLast4}`}
            payout={data.payout}
            countryCode={data.organization.countryCode}
          />
        </div>
      )}
    </div>
  );
}

function OrganizationDetailsCard({ organization }: { organization: OrganizationSummary }) {
  const { m } = useTranslations();
  const { name, slug, countryCode, defaultCurrency, timeZone } = organization;
  const update = useUpdateMyOrganization();
  const { data: market } = useMarketCapabilities(countryCode);

  const [nameDraft, setNameDraft] = useState(name);
  const [timeZoneDraft, setTimeZoneDraft] = useState(timeZone);

  // A time zone the market no longer offers still belongs in the list, or the
  // select would silently rewrite what the organization actually runs on.
  const zones = market?.timeZones ?? [];
  const timeZoneOptions = timeZone && !zones.includes(timeZone) ? [timeZone, ...zones] : zones;

  const dirty = nameDraft.trim() !== name || timeZoneDraft !== timeZone;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!dirty || !nameDraft.trim()) return;
    update.mutate(
      { name: nameDraft.trim(), timeZone: timeZoneDraft },
      {
        onSuccess: () => toast.success(m.admin.organizacaoSalva),
        onError: (err) => toast.error(resolveApiError(err, m)),
      }
    );
  }

  return (
    <form className="card" style={{ padding: 24, display: "grid", gap: 16 }} onSubmit={handleSubmit}>
      <h2 style={{ margin: 0, fontSize: 18 }}>{m.admin.dadosDaOrganizacao}</h2>

      <label>
        <span className="field-label">{m.admin.nomeDaOrganizacao}</span>
        <input
          className="input"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          autoComplete="organization"
        />
      </label>

      <label>
        <span className="field-label">{m.admin.timezoneLabel}</span>
        {timeZoneOptions.length > 0 ? (
          <select className="select" value={timeZoneDraft} onChange={(e) => setTimeZoneDraft(e.target.value)}>
            {timeZoneOptions.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        ) : (
          <input className="input" value={timeZoneDraft} onChange={(e) => setTimeZoneDraft(e.target.value)} />
        )}
        <span style={{ fontSize: 12, color: "var(--fg-2)" }}>{m.admin.ianaTimezoneHint}</span>
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
        <ReadOnlyField label={m.admin.enderecoPublicoLabel} value={`/e/${slug}/events`} mono />
        <ReadOnlyField label={m.admin.countryLabel} value={countryCode} />
        <ReadOnlyField label={m.admin.moedaLabel} value={defaultCurrency} />
      </div>
      <p style={{ fontSize: 12, color: "var(--fg-2)", margin: 0 }}>
        {m.admin.enderecoPublicoAjuda} {m.admin.paisEMoedaAjuda}
      </p>

      <div>
        <button className="btn btn-primary" type="submit" disabled={!dirty || !nameDraft.trim() || update.isPending}>
          {update.isPending ? m.admin.salvando : m.admin.salvarAlteracoes}
        </button>
      </div>
    </form>
  );
}

function PayoutCard({ payout, countryCode }: { payout: PayoutProfile; countryCode: string }) {
  const { m } = useTranslations();
  const update = useUpdatePayoutProfile();
  const { data: market } = useMarketCapabilities(countryCode);
  const payoutDocuments = market?.payoutDocuments.length ? market.payoutDocuments : DEFAULT_PAYOUT_DOCUMENTS;

  const [legalName, setLegalName] = useState(payout.legalName);
  const [documentTypeChoice, setDocumentTypeChoice] = useState(payout.documentType);
  const [document, setDocument] = useState("");
  const [errors, setErrors] = useState<{ legalName?: string; document?: string }>({});

  // The market answers which documents this country accepts, and it answers
  // late; the stored choice only wins while it is still one of them.
  const documentType = payoutDocuments.includes(documentTypeChoice) ? documentTypeChoice : payoutDocuments[0];

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (legalName.trim().length < 2) next.legalName = m.admin.razaoSocialObrigatoria;
    if (!document.trim()) next.document = m.admin.documentoObrigatorio;
    else if (!validateDocument(documentType, document)) next.document = m.admin.documentoInvalido;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    update.mutate(
      { legalName: legalName.trim(), documentType, document },
      {
        onSuccess: () => {
          // The document cannot be read back, so it never stays in the input.
          setDocument("");
          toast.success(m.admin.recebimentoSalvo);
        },
        onError: (err) => toast.error(resolveApiError(err, m)),
      }
    );
  }

  return (
    <form className="card" style={{ padding: 24, display: "grid", gap: 16 }} onSubmit={handleSubmit}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>{m.admin.recebimento}</h2>
        {payoutStatusBadge(payout, m)}
      </div>
      <p style={{ margin: 0, color: "var(--fg-2)", fontSize: 13 }}>{m.admin.recebimentoIntro}</p>

      <label>
        <span className="field-label">{m.admin.razaoSocial}</span>
        <input
          className="input"
          value={legalName}
          onChange={(e) => setLegalName(e.target.value)}
          autoComplete="organization"
        />
        {errors.legalName && <span style={errStyle}>{errors.legalName}</span>}
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(140px, 1fr) 2fr", gap: 12 }}>
        <label>
          <span className="field-label">{m.admin.tipoDeDocumento}</span>
          <select
            className="select"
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
        </label>
        <label>
          <span className="field-label">{m.admin.documentoLabel}</span>
          <input
            className="input"
            value={document}
            autoComplete="off"
            onChange={(e) => setDocument(formatDocument(documentType, e.target.value))}
            style={{ fontFamily: "var(--font-mono)" }}
          />
          {errors.document && <span style={errStyle}>{errors.document}</span>}
        </label>
      </div>

      <p style={{ fontSize: 12, color: "var(--fg-2)", margin: 0 }}>
        {payout.documentLast4 && (
          <>
            {m.admin.documentoTerminaEm}{" "}
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-1)" }}>{payout.documentLast4}</span>.{" "}
          </>
        )}
        {m.admin.documentoGuardadoComoHash}
      </p>

      <div>
        <button className="btn btn-primary" type="submit" disabled={update.isPending}>
          {update.isPending ? m.admin.salvando : m.admin.salvarRecebimento}
        </button>
      </div>
    </form>
  );
}

function ReadOnlyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <p
        style={{
          margin: 0,
          color: "var(--fg-1)",
          fontFamily: mono ? "var(--font-mono)" : undefined,
        }}
      >
        {value}
      </p>
    </div>
  );
}

const errStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  color: "var(--danger)",
  marginTop: 6,
};
