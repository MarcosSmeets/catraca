"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useStatement, type StatementEntry } from "@/lib/refund-api";
import { formatCurrencyLocale, formatDateLocale, type Messages } from "@/lib/i18n";

function kindLabels(m: Messages): Record<StatementEntry["kind"], string> {
  return {
    purchase: m.account.movementPurchase,
    refund: m.account.movementRefund,
    credit: m.account.movementCredit,
    fee: m.account.movementFee,
  };
}

const KIND_COLOR: Record<StatementEntry["kind"], string> = {
  purchase: "var(--fg-0)",
  refund: "var(--success)",
  credit: "var(--info)",
  fee: "var(--warn)",
};

export default function FinanceiroPage() {
  const { locale, m } = useTranslations();
  const KIND_LABEL = kindLabels(m);
  const { data: entries = [], isLoading } = useStatement();

  const total = entries.reduce((sum, e) => sum + e.amountCents, 0);

  return (
    <MainLayout>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px 96px" }}>
        <div style={{ marginBottom: 32 }}>
          <Link href="/profile" style={{ fontSize: 12, color: "var(--fg-2)", textDecoration: "none" }}>
            {m.account.backToProfile}
          </Link>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(36px, 5vw, 56px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "14px 0 8px",
              lineHeight: 0.95,
            }}
          >
            {m.ui.extratoFinanceiro}
          </h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            {m.account.financeIntro}
          </p>
        </div>

        <div
          style={{
            padding: 24,
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            marginBottom: 24,
            display: "grid",
            gridTemplateColumns: "1fr auto",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div>
            <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
              {m.account.netBalance}
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 40,
                letterSpacing: "0.02em",
                marginTop: 4,
                color: total >= 0 ? "var(--fg-0)" : "var(--danger)",
              }}
            >
              {formatCurrencyLocale(total, locale)}
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-2)" }}>{entries.length} {m.account.movements}</div>
        </div>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : entries.length === 0 ? (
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
            {m.account.noMovements}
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
            {entries.map((e, i) => (
              <div
                key={e.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "110px 1fr auto auto",
                  gap: 16,
                  alignItems: "center",
                  padding: "16px 20px",
                  borderTop: i === 0 ? "none" : "1px solid var(--line)",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    padding: "4px 8px",
                    background: "var(--bg-3)",
                    borderRadius: 6,
                    color: KIND_COLOR[e.kind],
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    width: "fit-content",
                  }}
                >
                  {KIND_LABEL[e.kind]}
                </span>
                <div>
                  <div style={{ fontSize: 14, color: "var(--fg-0)" }}>{e.description}</div>
                  <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>{formatDateLocale(e.at, locale)}</div>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontWeight: 600,
                    color: e.amountCents >= 0 ? "var(--fg-0)" : "var(--danger)",
                  }}
                >
                  {formatCurrencyLocale(e.amountCents, locale)}
                </span>
                {e.invoiceUrl ? (
                  <a
                    href={e.invoiceUrl}
                    target="_blank"
                    rel="noopener"
                    className="btn btn-ghost"
                    aria-label={m.ui.baixarComprovante}
                    style={{ padding: 8 }}
                  >
                    <Icon.arrow size={14} />
                  </a>
                ) : (
                  <span style={{ width: 32 }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
