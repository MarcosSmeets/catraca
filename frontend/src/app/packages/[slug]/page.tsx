"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { usePackage, usePurchasePackage } from "@/lib/packages-api";
import { formatCurrencyLocale, formatDateLocale, t } from "@/lib/i18n";

import { ApiError } from "@/lib/api";

interface Props {
  params: Promise<{ slug: string }>;
}

export default function PackageDetailPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const { slug } = React.use(params);
  const router = useRouter();
  const { data: pkg, isLoading } = usePackage(slug);
  const purchase = usePurchasePackage();
  const [installments, setInstallments] = useState(10);
  const [autoRenew, setAutoRenew] = useState(true);

  async function handleBuy() {
    if (!pkg) return;
    try {
      const { orderId } = await purchase.mutateAsync({
        slug: pkg.slug,
        installments,
        autoRenew,
      });
      toast.success(m.ui.pacoteReservado);
      router.push(`/orders/${orderId}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.discovery.packageBuyFailed);
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div style={{ padding: 48, color: "var(--fg-2)" }}>{m.ui.carregando}</div>
      </MainLayout>
    );
  }
  if (!pkg) {
    return (
      <MainLayout>
        <div style={{ padding: 48, textAlign: "center" }}>
          <h1>{m.discovery.packageNotFound}</h1>
          <Link href="/packages">{m.ui.verTodosOsPacotes}</Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/packages" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.ui.todosOsPacotes}
        </Link>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 40, marginTop: 20 }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              {pkg.clubName} {m.ui.temporada} {pkg.seasonYear}
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(40px, 6vw, 64px)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 500,
                margin: "8px 0 16px",
                lineHeight: 0.95,
              }}
            >
              {pkg.name}
            </h1>
            {pkg.description && (
              <p style={{ color: "var(--fg-1)", fontSize: 15, margin: "0 0 28px", maxWidth: 620 }}>
                {pkg.description}
              </p>
            )}

            {pkg.assignedSeat && (
              <div
                style={{
                  padding: 16,
                  background: "var(--brand-magenta-soft)",
                  border: "1px solid var(--brand-magenta-border)",
                  borderRadius: 10,
                  marginBottom: 28,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <Icon.pin size={18} style={{ color: "var(--brand-magenta)" }} />
                <div style={{ fontSize: 13 }}>
                  <b style={{ color: "var(--fg-0)" }}>{m.discovery.seasonSeat}</b>{" "}
                  {t(m.discovery.seasonSeatDetail, {
                    section: pkg.assignedSeat.section,
                    row: pkg.assignedSeat.row,
                    seat: pkg.assignedSeat.number,
                  })}
                </div>
              </div>
            )}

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
              {t(m.discovery.packageGamesIncluded, { count: pkg.events.length })}
            </h2>
            <div
              style={{
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              {pkg.events.map((ev, i) => (
                <div
                  key={ev.id}
                  style={{
                    padding: "14px 18px",
                    borderTop: i === 0 ? "none" : "1px solid var(--line)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {ev.homeTeam} × {ev.awayTeam}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                      {ev.league}
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: "var(--fg-2)", textAlign: "right" }}>
                    {formatDateLocale(ev.startsAt, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: 28,
              background: "var(--bg-2)",
              border: "1px solid var(--brand-magenta-border)",
              borderRadius: 14,
              height: "fit-content",
              position: "sticky",
              top: 24,
              display: "grid",
              gap: 18,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 44,
                    lineHeight: 1,
                    letterSpacing: "0.02em",
                  }}
                >
                  {formatCurrencyLocale(pkg.priceCents, locale)}
                </span>
                {pkg.priceCents < pkg.originalPriceCents && (
                  <span
                    style={{
                      fontSize: 13,
                      color: "var(--fg-3)",
                      textDecoration: "line-through",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {formatCurrencyLocale(pkg.originalPriceCents, locale)}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4 }}>
                ou {installments}× de {formatCurrencyLocale(Math.round(pkg.priceCents / installments), locale)}
              </div>
            </div>

            <div>
              <label className="field-label">Parcelas</label>
              <select
                className="input"
                value={installments}
                onChange={(e) => setInstallments(parseInt(e.target.value))}
              >
                {Array.from({ length: pkg.installments }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}× de {formatCurrencyLocale(Math.round(pkg.priceCents / n), locale)}
                  </option>
                ))}
              </select>
            </div>

            <label
              style={{
                display: "flex",
                gap: 10,
                alignItems: "center",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
              />
              {m.discovery.packageAutoRenew}
            </label>

            <button
              type="button"
              onClick={handleBuy}
              disabled={purchase.isPending}
              className="btn btn-primary btn-lg"
              style={{ width: "100%", justifyContent: "center" }}
            >
              {purchase.isPending ? m.ui.processando : m.discovery.packageSecureSeat}
              {!purchase.isPending && <Icon.arrow size={16} />}
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
