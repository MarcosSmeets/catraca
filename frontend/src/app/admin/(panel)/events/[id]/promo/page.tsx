"use client";

import type { Messages } from "@/lib/i18n";
import { formatDateOnlyLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  usePromoCodes,
  useCreatePromoCode,
  useDeletePromoCode,
  type PromoCode,
} from "@/lib/admin-events-extras-api";

interface Props {
  params: Promise<{ id: string }>;
}

function kindLabel(m: Messages): Record<PromoCode["kind"], string> {
    return {
  percent: m.admin.desconto2,
  fixed: m.admin.descontoR,
  courtesy: m.admin.cortesia,
};
}

export default function PromoPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const KIND_LABEL = kindLabel(m);
  const { id } = React.use(params);
  const { data: codes = [], isLoading } = usePromoCodes(id);
  const create = useCreatePromoCode(id);
  const remove = useDeletePromoCode(id);

  const [form, setForm] = useState({
    code: "",
    kind: "percent" as PromoCode["kind"],
    value: 10,
    maxUses: 0,
    expiresAt: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code) {
      toast.error(m.admin.informeUmCodigo);
      return;
    }
    try {
      await create.mutateAsync({
        code,
        kind: form.kind,
        value: Number(form.value),
        maxUses: form.maxUses || undefined,
        expiresAt: form.expiresAt || undefined,
      });
      toast.success(m.admin.codigoCriado);
      setForm((f) => ({ ...f, code: "" }));
    } catch {
      toast.error(m.admin.naoFoiPossivelCriarO2);
    }
  }

  return (
    <div style={{ padding: 32, maxWidth: 960 }}>
      <Link href={`/admin/events/${id}`} style={{ fontSize: 12, color: "var(--fg-2)" }}>
        {m.admin.voltarAoEvento}
      </Link>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "16px 0 8px",
        }}
      >
        {m.admin.codigosPromocionaisCortesias}
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        {m.admin.crieCodigosDeDescontoVouchers}
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          padding: 20,
          background: "var(--bg-2)",
          border: "1px solid var(--line)",
          borderRadius: 12,
          display: "grid",
          gap: 12,
          marginBottom: 32,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 180px 1fr", gap: 12 }}>
          <div>
            <label className="field-label">{m.admin.codigo}</label>
            <input
              className="input"
              value={form.code}
              placeholder="SOCIO20"
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              style={{ fontFamily: "var(--font-mono)" }}
            />
          </div>
          <div>
            <label className="field-label">Tipo</label>
            <select
              className="input"
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as PromoCode["kind"] }))}
            >
              <option value="percent">{m.admin.desconto2}</option>
              <option value="fixed">{m.admin.descontoR}</option>
              <option value="courtesy">{m.admin.cortesia100}</option>
            </select>
          </div>
          <div>
            <label className="field-label">
              {m.admin.valor}{form.kind === "percent" ? " (%)" : form.kind === "fixed" ? " (centavos)" : ""}
            </label>
            <input
              type="number"
              min={0}
              className="input"
              value={form.value}
              disabled={form.kind === "courtesy"}
              onChange={(e) => setForm((f) => ({ ...f, value: parseFloat(e.target.value) || 0 }))}
            />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="field-label">{m.admin.usosMaximos0Ilimitado}</label>
            <input
              type="number"
              min={0}
              className="input"
              value={form.maxUses}
              onChange={(e) => setForm((f) => ({ ...f, maxUses: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <div>
            <label className="field-label">Expira em</label>
            <input
              type="datetime-local"
              className="input"
              value={form.expiresAt}
              onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>
          <Icon.plus size={14} /> {create.isPending ? m.admin.criando : m.admin.adicionarCodigo}
        </button>
      </form>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>{m.admin.carregando}</div>
      ) : codes.length === 0 ? (
        <div style={{ color: "var(--fg-2)", padding: 24 }}>{m.admin.nenhumCodigoCriado}</div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {codes.map((c) => (
            <div
              key={c.id}
              style={{
                display: "grid",
                gridTemplateColumns: "160px 110px 1fr auto",
                gap: 16,
                alignItems: "center",
                padding: "14px 18px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 10,
              }}
            >
              <code
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  padding: "4px 8px",
                  background: "var(--bg-3)",
                  borderRadius: 6,
                  width: "fit-content",
                }}
              >
                {c.code}
              </code>
              <span
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--brand-magenta)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                {KIND_LABEL[c.kind]}
              </span>
              <div style={{ fontSize: 12, color: "var(--fg-2)" }}>
                {c.uses}
                {c.maxUses ? `/${c.maxUses}` : ""} usos
                {c.expiresAt && ` · expira ${formatDateOnlyLocale(c.expiresAt, locale)}`}
              </div>
              <button
                type="button"
                aria-label={m.admin.remover}
                className="btn btn-ghost"
                onClick={() => remove.mutate(c.id)}
              >
                <Icon.trash size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
