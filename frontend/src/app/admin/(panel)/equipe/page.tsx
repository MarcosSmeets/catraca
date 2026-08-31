"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminAuthStore } from "@/store/admin-auth";
import {
  adminAddOrgMember,
  adminRemoveOrgMember,
  useAdminOrgMembers,
  type AdminOrgMember,
  type AdminOrgRole,
} from "@/lib/admin-api";
import { resolveApiError } from "@/lib/api-error";
import { toast } from "sonner";
import type { Messages } from "@/lib/i18n";

function roleLabel(role: AdminOrgRole, m: Messages): string {
  switch (role) {
    case "admin":
      return m.admin.papelAdministrador;
    case "organizer":
      return m.admin.papelOrganizador;
    default:
      return m.admin.validacaoDeIngresso;
  }
}

export default function AdminEquipePage() {
  const { m } = useTranslations();
  const router = useRouter();
  const qc = useQueryClient();
  const adminUser = useAdminAuthStore((s) => s.adminUser);
  const clear = useAdminAuthStore((s) => s.clear);
  const role = adminUser?.role;
  const organizationId = adminUser?.organizationId ?? null;

  // An organizer only staffs the gate; the owner also builds the management team.
  const assignableRoles: AdminOrgRole[] = role === "admin" ? ["organizer", "staff"] : ["staff"];

  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminOrgRole>(assignableRoles[0]);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const canManage = (role === "admin" || role === "organizer") && !!organizationId;
  const { data, isLoading, isError, refetch } = useAdminOrgMembers(canManage ? organizationId : null);

  const invalidate = () =>
    void qc.invalidateQueries({ queryKey: ["admin-org-members", organizationId] });

  const add = useMutation({
    mutationFn: () =>
      adminAddOrgMember(organizationId!, { email: email.trim().toLowerCase(), role: newRole }),
    onSuccess: () => {
      toast.success(m.admin.membroAdicionado);
      setEmail("");
      invalidate();
    },
    onError: (e) => toast.error(resolveApiError(e, m)),
  });

  const remove = useMutation({
    mutationFn: (userId: string) => adminRemoveOrgMember(organizationId!, userId),
    onSuccess: () => {
      toast.success(m.admin.acessoRemovidoContaIntacta);
      setConfirmingId(null);
      invalidate();
    },
    onError: (e) => toast.error(resolveApiError(e, m)),
  });

  if (role === "platform_admin") {
    return (
      <div>
        <div className="admin-page-header">
          <h1 className="admin-page-header__title">{m.admin.equipe}</h1>
        </div>
        <p style={{ color: "var(--fg-2)" }}>
          {m.admin.administradoresDaPlataformaGerenciamMembros}{" "}
          <Link href="/admin/organizacoes" style={{ color: "var(--brand-magenta)" }}>
            {m.admin.organizacoes}
          </Link>
          .
        </p>
      </div>
    );
  }

  if (role === "staff") {
    return (
      <div>
        <div className="admin-page-header">
          <h1 className="admin-page-header__title">{m.admin.equipe}</h1>
        </div>
        <p style={{ color: "var(--fg-2)" }}>
          {m.admin.suaContaNaoTemPermissao}{" "}
          <Link href="/admin/tickets/scan" style={{ color: "var(--brand-magenta)" }}>
            {m.admin.validarIngresso}
          </Link>
          .
        </p>
      </div>
    );
  }

  if (role !== "admin" && role !== "organizer") {
    return (
      <p style={{ color: "var(--fg-2)" }}>
        <Link href="/admin" style={{ color: "var(--brand-magenta)" }}>
          {m.admin.voltarAoDashboard}
        </Link>
      </p>
    );
  }

  // A session can hold an operator role and still carry no organization: the
  // account was never linked, or the stored session predates the current link.
  // Signing in again is the fix the person can actually perform.
  if (!organizationId) {
    return (
      <div>
        <div className="admin-page-header">
          <h1 className="admin-page-header__title">{m.admin.equipe}</h1>
        </div>
        <div className="card" style={{ padding: 24, display: "grid", gap: 16, justifyItems: "start" }}>
          <p style={{ color: "var(--danger)", margin: 0 }}>{m.admin.suaContaNaoEstaVinculada}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              clear();
              router.replace("/admin/login");
            }}
          >
            {m.admin.sairEEntrarDeNovo}
          </button>
        </div>
      </div>
    );
  }

  const members = data?.items ?? [];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">{m.admin.membrosDaEquipe}</p>
          <h1 className="admin-page-header__title">{m.admin.equipe}</h1>
          <p style={{ color: "var(--fg-2)", margin: 0 }}>
            {m.admin.quemTemAcessoAoPainel} {m.admin.organizadorGerenciaEventos}
          </p>
        </div>
      </div>

      <form
        className="card"
        style={{ padding: 24, display: "grid", gap: 16, marginBottom: 24 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) add.mutate();
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(200px, 1fr) minmax(160px, 220px) auto",
            gap: 12,
            alignItems: "end",
          }}
        >
          <label>
            <span className="field-label">{m.admin.eMailDoMembro}</span>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={m.admin.nomeEmpresaCom}
              autoComplete="email"
            />
          </label>
          <label>
            <span className="field-label">{m.admin.papel}</span>
            <select
              className="select"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminOrgRole)}
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r, m)}
                </option>
              ))}
            </select>
          </label>
          <button className="btn btn-primary" type="submit" disabled={!email.trim() || add.isPending}>
            {m.admin.adicionarMembro}
          </button>
        </div>
        <p style={{ color: "var(--fg-2)", fontSize: 12, margin: 0 }}>
          {m.admin.oEMailPrecisaSerDeConta}
        </p>
      </form>

      {isLoading && <p role="status">{m.admin.carregandoEquipe}</p>}

      {isError && (
        <div role="alert" className="card" style={{ padding: 20, display: "grid", gap: 12, justifyItems: "start" }}>
          <p style={{ margin: 0 }}>{m.admin.naoFoiPossivelCarregarAEquipe}</p>
          <button className="btn btn-secondary" type="button" onClick={() => void refetch()}>
            {m.admin.tentarNovamente}
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <div className="card" style={{ overflow: "hidden" }}>
          {members.length === 0 && (
            <p role="status" style={{ padding: 32, textAlign: "center", color: "var(--fg-2)", margin: 0 }}>
              {m.admin.nenhumMembroAlemDeVoce}
            </p>
          )}
          {members.length > 0 && (
            <p
              style={{
                color: "var(--fg-2)",
                fontSize: 12,
                margin: 0,
                padding: "12px 24px",
                background: "var(--bg-1)",
              }}
            >
              {m.admin.removerTiraSoOAcesso}
            </p>
          )}
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              confirming={confirmingId === member.id}
              pending={remove.isPending && confirmingId === member.id}
              onAskConfirm={() => setConfirmingId(member.id)}
              onCancel={() => setConfirmingId(null)}
              onConfirm={() => remove.mutate(member.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MemberRow({
  member,
  confirming,
  pending,
  onAskConfirm,
  onCancel,
  onConfirm,
}: {
  member: AdminOrgMember;
  confirming: boolean;
  pending: boolean;
  onAskConfirm: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { m } = useTranslations();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto auto",
        gap: 16,
        alignItems: "center",
        padding: "16px 24px",
        borderTop: "1px dashed var(--line)",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <strong style={{ display: "block" }}>{member.name}</strong>
        <small style={{ color: "var(--fg-2)" }}>{member.email}</small>
      </div>

      <span className={member.role === "admin" ? "badge badge-magenta" : "badge"}>
        {roleLabel(member.role, m)}
      </span>

      {member.isSelf ? (
        <span className="badge badge-ghost">{m.admin.voce}</span>
      ) : member.canRemove ? (
        confirming ? (
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="btn btn-primary btn-sm" type="button" disabled={pending} onClick={onConfirm}>
              {m.admin.confirmar}
            </button>
            <button className="btn btn-secondary btn-sm" type="button" onClick={onCancel}>
              {m.admin.cancelar}
            </button>
          </span>
        ) : (
          <button className="btn btn-secondary btn-sm" type="button" onClick={onAskConfirm}>
            {m.admin.remover}
          </button>
        )
      ) : (
        <span />
      )}
    </div>
  );
}
