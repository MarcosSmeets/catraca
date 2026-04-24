"use client";

import { Icon } from "@/components/ui/Icon";
import { usePayoutSummary, usePayouts } from "@/lib/admin-events-extras-api";
import { formatCurrency } from "@/lib/mock-data";

const STATUS_LABEL: Record<string, string> = {
  scheduled: "Agendado",
  paid: "Pago",
  failed: "Falhou",
};

const STATUS_COLOR: Record<string, string> = {
  scheduled: "var(--warn)",
  paid: "var(--success)",
  failed: "var(--danger)",
};

export default function FinanceiroAdminPage() {
  const { data: summary } = usePayoutSummary();
  const { data: payouts = [], isLoading } = usePayouts();

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "0 0 8px",
        }}
      >
        Financeiro
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        Repasse de vendas, histórico de pagamentos e notas fiscais.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          marginBottom: 32,
        }}
      >
        <SummaryCard
          label="Disponível para saque"
          value={formatCurrency(summary?.availableCents ?? 0)}
          accent="var(--brand-magenta)"
        />
        <SummaryCard
          label="A caminho"
          value={formatCurrency(summary?.pendingCents ?? 0)}
          accent="var(--warn)"
        />
        <SummaryCard
          label="Faturamento histórico"
          value={formatCurrency(summary?.lifetimeCents ?? 0)}
          accent="var(--fg-0)"
        />
      </div>

      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 20,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "0 0 14px",
        }}
      >
        Histórico de repasses
      </h2>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
      ) : payouts.length === 0 ? (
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
          Nenhum repasse registrado ainda.
        </div>
      ) : (
        <div
          style={{
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {payouts.map((p, i) => (
            <div
              key={p.id}
              style={{
                display: "grid",
                gridTemplateColumns: "120px 1fr 140px 100px 40px",
                gap: 16,
                alignItems: "center",
                padding: "16px 20px",
                borderTop: i === 0 ? "none" : "1px solid var(--line)",
              }}
            >
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-2)" }}>
                {new Date(p.scheduledFor).toLocaleDateString("pt-BR")}
              </span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {formatCurrency(p.amountCents)}
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                  {p.method}
                  {p.reference ? ` · ${p.reference}` : ""}
                </div>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  padding: "4px 8px",
                  background: "var(--bg-3)",
                  color: STATUS_COLOR[p.status],
                  borderRadius: 6,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  width: "fit-content",
                }}
              >
                {STATUS_LABEL[p.status]}
              </span>
              <span style={{ fontSize: 11, color: "var(--fg-2)" }}>
                {p.paidAt ? new Date(p.paidAt).toLocaleDateString("pt-BR") : "—"}
              </span>
              {p.invoiceUrl ? (
                <a
                  href={p.invoiceUrl}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-ghost"
                  aria-label="Baixar nota fiscal"
                  style={{ padding: 6 }}
                >
                  <Icon.arrow size={12} />
                </a>
              ) : (
                <span />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div
      style={{
        padding: 20,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 12,
      }}
    >
      <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 28,
          letterSpacing: "0.02em",
          color: accent,
          marginTop: 6,
        }}
      >
        {value}
      </div>
    </div>
  );
}
