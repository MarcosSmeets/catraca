"use client";

import type { Messages } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Pagination from "@/components/ui/Pagination";
import { useAdminAuthStore } from "@/store/admin-auth";
import { ApiError } from "@/lib/api";
import { type OrganizerLead, type OrganizerLeadStatus, useAdminOrganizerLeads, usePatchOrganizerLead } from "@/lib/admin-api";
import styles from "./leads.module.css";

const LIMIT = 20;
function leadStatuses(m: Messages): Array<[OrganizerLeadStatus | "", string]> {
  return [
    ["", m.admin.todos],
    ["new", m.admin.novo],
    ["contacted", m.admin.contatado],
    ["qualified", m.admin.qualificado],
    ["won", m.admin.convertido],
    ["lost", m.admin.perdido],
  ];
}

function LeadEditor({ lead }: { lead: OrganizerLead }) {
  const { locale, m } = useTranslations();
  const patch = usePatchOrganizerLead();
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  async function save() {
    try {
      await patch.mutateAsync({ id: lead.id, status, notes });
      toast.success(m.admin.leadAtualizado);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : m.admin.naoFoiPossivelAtualizarO);
    }
  }
  return <div style={{ display: "grid", gap: 12, padding: 18, background: "var(--bg-1)", borderTop: "1px dashed var(--line)" }}>
    <div className={styles.editorFields}>
      <label><span className="field-label">Status</span><select className="select" value={status} onChange={(e) => setStatus(e.target.value as OrganizerLeadStatus)}>{leadStatuses(m).slice(1).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label><span className="field-label">Notas internas</span><textarea className="input" rows={3} maxLength={8000} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
    </div>
    <div style={{ display: "flex", justifyContent: "flex-end" }}><button className="btn btn-primary btn-sm" type="button" disabled={patch.isPending || (status === lead.status && notes === lead.notes)} onClick={() => void save()}>{patch.isPending ? m.admin.salvando2 : m.admin.salvarAlteracoes}</button></div>
  </div>;
}

export default function OrganizerLeadsPage() {
  const { locale, m } = useTranslations();
  const role = useAdminAuthStore((state) => state.adminUser?.role);
  const allowed = role === "platform_admin";
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrganizerLeadStatus | "">("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = useAdminOrganizerLeads({ q: query || undefined, status, page, limit: LIMIT }, allowed);
  if (!allowed) return <p style={{ color: "var(--fg-2)" }}>{m.admin.estaPaginaERestritaA} <Link href="/admin" style={{ color: "var(--brand-magenta)" }}>{m.admin.voltarAoDashboard}</Link>.</p>;
  const items = data?.items ?? [];
  return <div>
    <div className="admin-page-header"><div><p className="t-eyebrow">{m.admin.aquisicaoB2b}</p><h1 className="admin-page-header__title">{m.admin.leadsDeOrganizadores}</h1><p style={{ color: "var(--fg-2)", margin: 0 }}>{m.admin.acompanheContatosEnviadosPelaLanding}</p></div></div>
    <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(draft.trim()); }} className={`card ${styles.filters}`}>
      <label><span className="field-label">{m.admin.buscar}</span><input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={m.admin.nomeEMailOuOrganizacao} /></label>
      <label><span className="field-label">Status</span><select className="select" value={status} onChange={(e) => { setStatus(e.target.value as OrganizerLeadStatus | ""); setPage(1); }}>{leadStatuses(m).map(([value, label]) => <option key={value || "all"} value={value}>{label}</option>)}</select></label>
      <button className="btn btn-primary" type="submit">{m.admin.buscar}</button>
    </form>
    {isLoading && <p role="status">{m.admin.carregandoLeads}</p>}
    {isError && <div role="alert" className="card" style={{ padding: 20 }}><p>{m.admin.naoFoiPossivelCarregarOs}</p><button className="btn btn-secondary" onClick={() => void refetch()}>{m.admin.tentarNovamente}</button></div>}
    {!isLoading && !isError && items.length === 0 && <div role="status" className="card" style={{ padding: 32, textAlign: "center", color: "var(--fg-2)" }}>{m.admin.nenhumLeadEncontrado}</div>}
    {items.length > 0 && <div className="card" style={{ overflow: "hidden" }}>{items.map((lead) => <div key={lead.id}>
      <button type="button" onClick={() => setExpanded(expanded === lead.id ? null : lead.id)} aria-expanded={expanded === lead.id} className={styles.leadRow}>
        <span><strong style={{ display: "block" }}>{lead.organization}</strong><small style={{ color: "var(--fg-2)" }}>{lead.name}</small></span><span className={styles.contact}><span>{lead.email}</span><small style={{ color: "var(--fg-2)" }}>{lead.phone || m.admin.semTelefone}</small></span><span className="badge">{leadStatuses(m).find(([value]) => value === lead.status)?.[1] ?? lead.status}</span><time dateTime={lead.createdAt} style={{ color: "var(--fg-2)", fontSize: 12 }}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(lead.createdAt))}</time>
      </button>
      {expanded === lead.id && <><div style={{ padding: "16px 18px", whiteSpace: "pre-wrap", color: "var(--fg-1)" }}>{lead.description || m.admin.nenhumaDescricaoInformada}</div><LeadEditor lead={lead} /></>}
    </div>)}</div>}
    <Pagination page={page} total={data?.total ?? 0} limit={data?.pageSize ?? LIMIT} onPageChange={setPage} />
  </div>;
}
