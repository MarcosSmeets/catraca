"use client";

import React from "react";
import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { AddonCard } from "@/components/features/addons/AddonCard";
import { useAddons, usePurchaseAddon } from "@/lib/addons-api";
import { ApiError } from "@/lib/api";

interface Props {
  params: Promise<{ id: string }>;
}

export default function LojaPage({ params }: Props) {
  const { id } = React.use(params);
  const { data: items = [], isLoading } = useAddons(id, "merch");
  const purchase = usePurchaseAddon();

  async function buy(addonId: string) {
    try {
      await purchase.mutateAsync({ addonId, quantity: 1 });
      toast.success("Produto adicionado.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Não foi possível comprar.");
    }
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 840, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href={`/events/${id}`} style={{ fontSize: 12, color: "var(--fg-2)" }}>
          ← Voltar ao evento
        </Link>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 52px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "14px 0 8px",
            lineHeight: 0.95,
          }}
        >
          Loja oficial
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          Produtos oficiais do clube e da arena. Retire no dia do evento.
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
        ) : items.length === 0 ? (
          <div
            style={{
              padding: 48,
              textAlign: "center",
              background: "var(--bg-2)",
              border: "1px dashed var(--line)",
              borderRadius: 14,
              color: "var(--fg-2)",
            }}
          >
            Nenhum produto disponível.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {items.map((it) => (
              <AddonCard key={it.id} addon={it} onSelect={() => buy(it.id)} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
