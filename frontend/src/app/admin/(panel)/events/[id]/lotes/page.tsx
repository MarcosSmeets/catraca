"use client";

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
  const { id } = React.use(params);
  const { data: tiers = [], isLoading } = useSalesTiers(id);
  const create = useCreateSalesTier(id);
  const remove = useDeleteSalesTier(id);

  const [form, setForm] = useState({
    name: "1º lote",
    order: 1,
    startsAt: "",
    endsAt: "",
    discountPercent: 0,
    capacity: 0,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.startsAt) {
      toast.error("Nome e data de início são obrigatórios.");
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
      toast.success("Lote criado.");
      setForm((f) => ({ ...f, name: `${Number(f.order) + 1}º lote`, order: f.order + 1, startsAt: "", endsAt: "" }));
    } catch {
      toast.error("Não foi possível criar o lote.");
    }
  }

  async function handleRemove(tierId: string) {
    if (!window.confirm("Remover este lote?")) return;
    try {
      await remove.mutateAsync(tierId);
      toast.success("Lote removido.");
    } catch {
      toast.error("Não foi possível remover.");
    }
  }

  return (
    <div style={{ padding: 32, maxWidth: 960 }}>
      <Link href={`/admin/events/${id}`} style={{ fontSize: 12, color: "var(--fg-2)" }}>
        ← Voltar ao evento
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
        Lotes de venda
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        Programe a abertura de cada lote com desconto ou capacidade diferenciada.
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
            <label className="field-label">Nome do lote</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="field-label">Ordem</label>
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
            <label className="field-label">Fecha em (opcional)</label>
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
            <label className="field-label">Desconto (%)</label>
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
            <label className="field-label">Capacidade (0 = ilimitado)</label>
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
          <Icon.plus size={14} /> {create.isPending ? "Criando…" : "Adicionar lote"}
        </button>
      </form>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
      ) : tiers.length === 0 ? (
        <div style={{ color: "var(--fg-2)", padding: 24 }}>Nenhum lote configurado.</div>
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
                  {new Date(t.startsAt).toLocaleString("pt-BR")}
                  {t.endsAt && ` → ${new Date(t.endsAt).toLocaleString("pt-BR")}`}
                </div>
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-1)" }}>
                {t.discountPercent ? `−${t.discountPercent}%` : "—"}
                {t.capacity ? ` · ${t.capacity} vagas` : ""}
              </div>
              <button
                type="button"
                aria-label="Remover"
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
