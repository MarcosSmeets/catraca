"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import React from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { FavoriteButton } from "@/components/features/favorites/FavoriteButton";

interface Props {
  params: Promise<{ slug: string }>;
}

export default function ClubPage({ params }: Props) {
  const { m } = useTranslations();
  const { slug } = React.use(params);

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.discovery.back}
        </Link>

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 24, marginTop: 20, alignItems: "end" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              {m.discovery.club}
            </div>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(44px, 7vw, 92px)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 500,
                margin: "8px 0 4px",
                lineHeight: 0.9,
              }}
            >
              {slug.replace(/-/g, " ")}
            </h1>
            <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>{m.discovery.clubIntro}</p>
          </div>
          <FavoriteButton entityKind="team" entityId={slug} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: 24,
            marginTop: 40,
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 24,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 500,
                margin: "0 0 14px",
              }}
            >
              {m.discovery.upcomingMatches}
            </h2>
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
              {m.discovery.clubCalendarPending}
            </div>
          </div>

          <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
            <Link
              href={`/packages?club=${slug}`}
              style={{
                display: "grid",
                gridTemplateColumns: "36px 1fr auto",
                gap: 12,
                padding: 16,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: "var(--brand-magenta-soft)",
                  color: "var(--brand-magenta)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Icon.ticket size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{m.ui.pacotesCadeiraCativa}</div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                  {m.discovery.seasonClassics}
                </div>
              </div>
              <Icon.arrow size={14} style={{ alignSelf: "center" }} />
            </Link>
            <div
              style={{
                padding: 16,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                fontSize: 13,
                color: "var(--fg-2)",
              }}
            >
              {m.ui.lojaOficialIntegradaEmBreve}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
