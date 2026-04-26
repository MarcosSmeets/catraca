"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { AddonCard } from "@/components/features/addons/AddonCard";
import { useAddons, usePurchaseAddon } from "@/lib/addons-api";
import { ApiError } from "@/lib/api";

interface Props {
  params: Promise<{ id: string }>;
}

export default function EstacionamentoPage({ params }: Props) {
  const { id } = React.use(params);
  const { data: spots = [], isLoading } = useAddons(id, "parking");
  const purchase = usePurchaseAddon();
  const [selected, setSelected] = useState<string | null>(null);

  async function handleBuy() {
    if (!selected) return;
    try {
      await purchase.mutateAsync({ addonId: selected, quantity: 1 });
      toast.success("Vaga reservada.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Não foi possível reservar.");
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
          Estacionamento
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          Reserve sua vaga próxima ao setor do seu ingresso.
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
        ) : spots.length === 0 ? (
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
            Estacionamento não disponível para este evento.
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gap: 10 }}>
              {spots.map((s) => (
                <AddonCard
                  key={s.id}
                  addon={s}
                  selected={selected === s.id}
                  onSelect={() => setSelected(s.id)}
                />
              ))}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%", marginTop: 20, justifyContent: "center" }}
              onClick={handleBuy}
              disabled={!selected || purchase.isPending}
            >
              {purchase.isPending ? "Reservando…" : "Reservar vaga"}
              {!purchase.isPending && <Icon.arrow size={16} />}
            </button>
          </>
        )}
      </div>
    </MainLayout>
  );
}
