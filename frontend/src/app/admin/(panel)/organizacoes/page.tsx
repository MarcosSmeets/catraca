"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminAuthStore } from "@/store/admin-auth";
import {
  useAdminOrganizationsList,
  adminStartOrgSubscriptionCheckout,
  adminCreateOrganization,
  adminAddOrgMember,
} from "@/lib/admin-api";
import { Icon } from "@/components/ui/Icon";
import { toast } from "sonner";

function OrgInviteRow({ orgId }: { orgId: string }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"organizer" | "staff">("organizer");

  const mut = useMutation({
    mutationFn: () => adminAddOrgMember(orgId, { email: email.trim().toLowerCase(), role }),
    onSuccess: () => {
      toast.success("Membro vinculado à organização.");
      setEmail("");
    },
    onError: (e: Error) => toast.error(e.message || "Não foi possível adicionar."),
  });

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 200px auto",
        gap: 12,
        alignItems: "end",
        padding: "16px 24px",
        background: "var(--bg-1)",
        borderTop: "1px dashed var(--line)",
      }}
    >
      <div>
        <label className="field-label">E-mail (usuário já cadastrado)</label>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@empresa.com"
        />
      </div>
      <div>
        <label className="field-label">Papel</label>
        <select
          className="select"
          value={role}
          onChange={(e) => setRole(e.target.value as "organizer" | "staff")}
        >
          <option value="organizer">Administrador</option>
          <option value="staff">Validação de ingresso</option>
        </select>
      </div>
      <button
        type="button"
        className="btn btn-secondary"
        disabled={!email.trim() || mut.isPending}
        onClick={() => mut.mutate()}
      >
        Adicionar membro
      </button>
    </div>
  );
}

function orgInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

export default function AdminOrganizationsPage() {
  const adminUser = useAdminAuthStore((s) => s.adminUser);
  const isPlatformAdmin = adminUser?.role === "platform_admin";
  const qc = useQueryClient();
  const { data, isLoading, isError } = useAdminOrganizationsList(isPlatformAdmin);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [openMembersFor, setOpenMembersFor] = useState<string | null>(null);

  const createMut = useMutation({
    mutationFn: () => adminCreateOrganization({ name: name.trim(), slug: slug.trim() }),
    onSuccess: () => {
      toast.success("Organização criada.");
      setName("");
      setSlug("");
      void qc.invalidateQueries({ queryKey: ["admin-organizations"] });
    },
    onError: (e: Error) => toast.error(e.message || "Não foi possível criar."),
  });

  const checkoutMut = useMutation({
    mutationFn: (orgId: string) => adminStartOrgSubscriptionCheckout(orgId),
    onSuccess: (res) => {
      toast.success(`Assinatura ativada (próxima cobrança: ${res.nextDueDate || "—"}).`);
      void qc.invalidateQueries({ queryKey: ["admin-organizations"] });
    },
    onError: (e: Error) => toast.error(e.message || "Checkout indisponível."),
  });

  if (!isPlatformAdmin) {
    return (
      <p style={{ fontSize: 14, color: "var(--fg-2)" }}>
        Esta página é restrita a administradores da plataforma.{" "}
        <Link href="/admin" style={{ color: "var(--brand-magenta)" }}>
          Voltar ao dashboard
        </Link>
        .
      </p>
    );
  }

  const items = data?.items ?? [];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">Multi-tenant</p>
          <h1 className="admin-page-header__title">Organizações</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            Empresas cadastradas e assinatura recorrente (Asaas).
          </p>
        </div>
      </div>

      <section className="card" style={{ padding: 22, marginBottom: 20 }}>
        <div className="t-eyebrow" style={{ marginBottom: 14 }}>
          Nova organização
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr auto",
            gap: 12,
            alignItems: "end",
          }}
        >
          <div>
            <label className="field-label">Nome</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Flamengo Esporte Clube"
            />
          </div>
          <div>
            <label className="field-label">Slug (URL)</label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  top: 13,
                  fontSize: 13,
                  color: "var(--fg-3)",
                  fontFamily: "var(--font-mono)",
                  pointerEvents: "none",
                }}
              >
                catraca.io/
              </span>
              <input
                className="input"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                placeholder="flamengo"
                style={{ paddingLeft: 92, fontFamily: "var(--font-mono)" }}
              />
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!name.trim() || !slug.trim() || createMut.isPending}
            onClick={() => createMut.mutate()}
          >
            {createMut.isPending ? "Criando…" : "Criar organização"}
          </button>
        </div>
      </section>

      {isLoading && <p style={{ color: "var(--fg-3)", fontSize: 13 }}>Carregando…</p>}
      {isError && <p style={{ color: "var(--danger)", fontSize: 13 }}>Falha ao carregar lista.</p>}

      <div className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 140px 120px 120px 280px",
            padding: "12px 24px",
            borderBottom: "1px solid var(--line)",
            fontSize: 10,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--fg-2)",
            fontWeight: 600,
            background: "var(--bg-1)",
          }}
        >
          <div>Nome</div>
          <div>Slug</div>
          <div>Assinatura</div>
          <div>Catálogo</div>
          <div>Ações</div>
        </div>

        {items.map((o, i) => {
          const sub = (o.subscriptionStatus ?? "").toLowerCase();
          const isActive = sub === "active";
          const isTrialing = sub === "trialing";
          return (
            <Fragment key={o.id}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 140px 120px 120px 280px",
                  padding: "18px 24px",
                  alignItems: "center",
                  borderBottom: i < items.length - 1 || openMembersFor === o.id ? "1px solid var(--line)" : 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: "var(--brand-magenta-soft)",
                      color: "var(--brand-magenta)",
                      display: "grid",
                      placeItems: "center",
                      fontFamily: "var(--font-display)",
                      fontSize: 14,
                      letterSpacing: "0.04em",
                      flexShrink: 0,
                    }}
                  >
                    {orgInitials(o.name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{o.name}</div>
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 12,
                    color: "var(--brand-magenta)",
                  }}
                >
                  {o.slug}
                </div>
                <div>
                  {isActive && (
                    <span className="badge badge-success">
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
                      active
                    </span>
                  )}
                  {isTrialing && <span className="badge badge-warn">trialing</span>}
                  {!isActive && !isTrialing && (
                    <span className="badge">{o.subscriptionStatus ?? "—"}</span>
                  )}
                </div>
                <div>
                  <Link
                    href={`/e/${o.slug}/events`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--brand-magenta)", fontSize: 13, fontWeight: 600, textDecoration: "none" }}
                  >
                    Abrir vitrine →
                  </Link>
                </div>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={checkoutMut.isPending}
                    onClick={() => checkoutMut.mutate(o.id)}
                  >
                    Ativar assinatura
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--fg-2)" }}
                    onClick={() => setOpenMembersFor(openMembersFor === o.id ? null : o.id)}
                    aria-expanded={openMembersFor === o.id}
                  >
                    <Icon.user size={14} /> Membros
                  </button>
                </div>
              </div>
              {openMembersFor === o.id && <OrgInviteRow orgId={o.id} />}
            </Fragment>
          );
        })}

        {items.length === 0 && !isLoading && (
          <div
            style={{
              padding: "40px 24px",
              textAlign: "center",
              color: "var(--fg-3)",
              fontSize: 13,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.06em",
              borderTop: "1px dashed var(--line)",
            }}
          >
            Crie uma nova organização acima para liberar eventos em um novo tenant.
          </div>
        )}
      </div>
    </div>
  );
}
