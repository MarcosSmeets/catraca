"use client";

import { formatDateLocale, t } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  useSalesTiers,
  useCreateSalesTier,
  useDeleteSalesTier,
} from "@/lib/admin-events-extras-api";

interface Props {
  params: Promise<{ id: string }>;
}

export default function EventLotesPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const { id } = React.use(params);
  const { data: tiers = [], isLoading } = useSalesTiers(id);
  const create = useCreateSalesTier(id);
  const remove = useDeleteSalesTier(id);

  const [form, setForm] = useState({
    name: m.admin.k1Lote,
    order: 1,
    startsAt: "",
    endsAt: "",
    discountPercent: 0,
    capacity: 0,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.startsAt) {
      toast.error(m.admin.nomeEDataDeInicio);
      return;
    }
    try {
      await create.mutateAsync({
        name: form.name.trim(),
        order: Number(form.order),
        startsAt: form.startsAt,
        endsAt: form.endsAt || undefined,
        discountPercent: form.discountPercent || undefined,
        capacity: form.capacity || undefined,
      });
      toast.success(m.admin.loteCriado);
      setForm((f) => ({ ...f, name: t(m.admin.tierName, { n: Number(f.order) + 1 }), order: f.order + 1, startsAt: "", endsAt: "" }));
    } catch {
      toast.error(m.admin.naoFoiPossivelCriarO);
    }
  }

  async function handleRemove(tierId: string) {
    if (!window.confirm(m.admin.removerEsteLote)) return;
    try {
      await remove.mutateAsync(tierId);
      toast.success(m.admin.loteRemovido);
    } catch {
      toast.error(m.admin.naoFoiPossivelRemover);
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
        {m.admin.lotesDeVenda}
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        {m.admin.programeAAberturaDeCada}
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
        <div style={{ display: "grid", gridTemplateColumns: "1fr 100px", gap: 12 }}>
          <div>
            <label className="field-label">{m.admin.nomeDoLote}</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="field-label">{m.admin.ordem}</label>
            <input
              type="number"
              min={1}
              className="input"
              value={form.order}
              onChange={(e) => setForm((f) => ({ ...f, order: parseInt(e.target.value) || 1 }))}
            />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="field-label">Abre em</label>
            <input
              type="datetime-local"
              className="input"
              value={form.startsAt}
              onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
            />
          </div>
          <div>
            <label className="field-label">{m.admin.fechaEmOpcional}</label>
            <input
              type="datetime-local"
              className="input"
              value={form.endsAt}
              onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
            />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="field-label">{m.admin.desconto}</label>
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              value={form.discountPercent}
              onChange={(e) =>
                setForm((f) => ({ ...f, discountPercent: parseFloat(e.target.value) || 0 }))
              }
            />
          </div>
          <div>
            <label className="field-label">{m.admin.capacidade0Ilimitado}</label>
            <input
              type="number"
              min={0}
              className="input"
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: parseInt(e.target.value) || 0 }))}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>
          <Icon.plus size={14} /> {create.isPending ? m.admin.criando : m.admin.adicionarLote}
        </button>
      </form>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>{m.admin.carregando}</div>
      ) : tiers.length === 0 ? (
        <div style={{ color: "var(--fg-2)", padding: 24 }}>{m.admin.nenhumLoteConfigurado}</div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {tiers.map((t) => (
            <div
              key={t.id}
              style={{
                display: "grid",
                gridTemplateColumns: "40px 1fr auto auto",
                gap: 16,
                alignItems: "center",
                padding: "14px 18px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 10,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  color: "var(--brand-magenta)",
                }}
              >
                #{t.order}
              </span>
              <div>
                <div style={{ fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2 }}>
                  {formatDateLocale(t.startsAt, locale)}
                  {t.endsAt && ` → ${formatDateLocale(t.endsAt, locale)}`}
                </div>
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-1)" }}>
                {t.discountPercent ? `−${t.discountPercent}%` : "—"}
                {t.capacity ? ` · ${t.capacity} vagas` : ""}
              </div>
              <button
                type="button"
                aria-label={m.admin.remover}
                className="btn btn-ghost"
                onClick={() => handleRemove(t.id)}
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
