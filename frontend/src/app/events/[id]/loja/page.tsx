"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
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
  const { m } = useTranslations();
  const { id } = React.use(params);
  const { data: items = [], isLoading } = useAddons(id, "merch");
  const purchase = usePurchaseAddon();

  async function buy(addonId: string) {
    try {
      await purchase.mutateAsync({ addonId, quantity: 1 });
      toast.success(m.ui.produtoAdicionado);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.discovery.storeFailed);
    }
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 840, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href={`/events/${id}`} style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.discovery.backToEvent}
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
          {m.ui.lojaOficial}
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          {m.discovery.storeIntro}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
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
            {m.discovery.storeEmpty}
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
