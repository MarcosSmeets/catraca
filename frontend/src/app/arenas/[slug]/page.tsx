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

export default function ArenaPage({ params }: Props) {
  const { m } = useTranslations();
  const { slug } = React.use(params);

  // TODO: wire up to /venues/[slug] + /venues/[slug]/events.
  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.discovery.back}
        </Link>

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 24, marginTop: 20, alignItems: "end" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              Arena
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
            <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>{m.discovery.arenaIntro}</p>
          </div>
          <FavoriteButton entityKind="venue" entityId={slug} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
            marginTop: 40,
          }}
        >
          <InfoCard icon={<Icon.map size={18} />} title="Como chegar" body={m.discovery.arenaAccess} />
          <InfoCard icon={<Icon.pin size={18} />} title={m.ui.setores} body={m.ui.mapaInterativoAcessibilidade} />
          <InfoCard icon={<Icon.spark size={18} />} title="Galeria 360°" body={m.discovery.arenaViews} />
        </div>

        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "48px 0 14px",
          }}
        >
          {m.discovery.arenaUpcoming}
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
          {m.discovery.arenaEventsPending}
        </div>
      </div>
    </MainLayout>
  );
}

function InfoCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div
      style={{
        padding: 18,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 12,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: "var(--bg-3)",
          color: "var(--brand-magenta)",
          display: "grid",
          placeItems: "center",
          marginBottom: 12,
        }}
      >
        {icon}
      </div>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{title}</div>
      <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4 }}>{body}</div>
    </div>
  );
}
