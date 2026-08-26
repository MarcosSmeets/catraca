"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { usePackages } from "@/lib/packages-api";
import { formatCurrencyLocale, t } from "@/lib/i18n";

export default function PackagesPage() {
  const { locale, m } = useTranslations();
  const { data: packages = [], isLoading } = usePackages();

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          {m.ui.fidelidade}
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 72px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "8px 0 12px",
            lineHeight: 0.95,
          }}
        >
          {m.discovery.packagesTitle}
        </h1>
        <p style={{ color: "var(--fg-1)", fontSize: 16, margin: "0 0 40px", maxWidth: 640 }}>
          {m.discovery.packagesIntro}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>{m.ui.carregando}</div>
        ) : packages.length === 0 ? (
          <div
            style={{
              padding: 64,
              textAlign: "center",
              background: "var(--bg-2)",
              border: "1px dashed var(--line)",
              borderRadius: 14,
              color: "var(--fg-2)",
            }}
          >
            {m.discovery.packagesEmpty}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 16,
            }}
          >
            {packages.map((p) => {
              const discount = Math.round(
                (1 - p.priceCents / p.originalPriceCents) * 100,
              );
              return (
                <Link
                  key={p.id}
                  href={`/packages/${p.slug}`}
                  style={{
                    padding: 24,
                    background: "var(--bg-2)",
                    border: "1px solid var(--line)",
                    borderRadius: 14,
                    textDecoration: "none",
                    color: "inherit",
                    display: "block",
                  }}
                >
                  <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
                    {p.clubName} · {p.seasonYear}
                  </div>
                  <h2
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 26,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                      fontWeight: 500,
                      margin: "8px 0 12px",
                      lineHeight: 1,
                    }}
                  >
                    {p.name}
                  </h2>
                  <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "0 0 16px", minHeight: 36 }}>
                    {p.description}
                  </p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 8 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 30,
                        color: "var(--fg-0)",
                      }}
                    >
                      {formatCurrencyLocale(p.priceCents, locale)}
                    </span>
                    {discount > 0 && (
                      <span
                        style={{
                          fontSize: 11,
                          fontFamily: "var(--font-mono)",
                          color: "var(--success)",
                          padding: "2px 6px",
                          background: "oklch(0.72 0.17 150 / 0.12)",
                          borderRadius: 4,
                        }}
                      >
                        −{discount}%
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--fg-2)" }}>
                    {t(m.discovery.packageGames, { games: p.totalGames, installments: p.installments })}
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      paddingTop: 14,
                      borderTop: "1px dashed var(--line)",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--brand-magenta)",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    {m.ui.verDetalhes} <Icon.arrow size={14} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
