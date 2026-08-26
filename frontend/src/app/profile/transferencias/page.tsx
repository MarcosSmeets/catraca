"use client";

import type { Messages } from "@/lib/i18n";
import { formatDateOnlyLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useMyTransfers, useCancelTransfer, type Transfer } from "@/lib/transfer-api";

function statusLabel(m: Messages): Record<Transfer["status"], string> {
  return {
    pending: m.ui.aguardando,
    accepted: m.ui.aceito,
    rejected: m.ui.rejeitado,
    cancelled: m.ui.cancelado,
    expired: m.ui.expirado,
  };
}

const STATUS_COLOR: Record<Transfer["status"], string> = {
  pending: "var(--warn)",
  accepted: "var(--success)",
  rejected: "var(--danger)",
  cancelled: "var(--fg-2)",
  expired: "var(--fg-2)",
};

export default function TransferenciasPage() {
  const { locale, m } = useTranslations();
  const STATUS_LABEL = statusLabel(m);
  const { data, isLoading } = useMyTransfers();
  const cancel = useCancelTransfer();
  const [tab, setTab] = useState<"sent" | "received">("sent");

  const list = tab === "sent" ? data?.sent ?? [] : data?.received ?? [];

  return (
    <MainLayout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/profile" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.tickets.backToProfile}
        </Link>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 56px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "14px 0 24px",
            lineHeight: 0.95,
          }}
        >
          {m.tickets.transfersTitle}
        </h1>

        <div
          role="tablist"
          style={{
            display: "flex",
            gap: 4,
            padding: 4,
            background: "var(--bg-2)",
            borderRadius: 999,
            border: "1px solid var(--line)",
            width: "fit-content",
            marginBottom: 24,
          }}
        >
          {(["sent", "received"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: tab === t ? "var(--brand-magenta)" : "transparent",
                color: tab === t ? "white" : "var(--fg-2)",
                fontSize: 12,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {t === "sent" ? m.ui.enviados : m.ui.recebidos}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : list.length === 0 ? (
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
            {m.tickets.noTransfers} {tab === "sent" ? "enviada" : "recebida"}.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {list.map((t) => (
              <div
                key={t.id}
                style={{
                  padding: "16px 20px",
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {t.event?.homeTeam} × {t.event?.awayTeam}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
                    {tab === "sent"
                      ? `Para ${t.recipientName ?? t.recipientEmail ?? t.recipientPhone ?? "—"}`
                      : `De ${t.senderName}`}
                    {" · "}
                    {formatDateOnlyLocale(t.createdAt, locale)}
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    padding: "4px 8px",
                    background: "var(--bg-3)",
                    color: STATUS_COLOR[t.status],
                    borderRadius: 6,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {STATUS_LABEL[t.status]}
                </span>
                {tab === "sent" && t.status === "pending" ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={async () => {
                      try {
                        await cancel.mutateAsync(t.id);
                        toast.success(m.ui.conviteCancelado);
                      } catch {
                        toast.error(m.tickets.transferCancelFailed);
                      }
                    }}
                  >
                    <Icon.close size={14} />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
