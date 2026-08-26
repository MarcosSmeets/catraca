"use client";

import type { Messages } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";

function articles(m: Messages): Array<{ slug: string; title: string; category: string }> {
  return [
  {
    slug: "como-comprar",
    title: m.content.artBuyTitle,
    category: m.content.catBuy,
  },
  {
    slug: "revenda-funciona",
    title: m.content.artResaleTitle,
    category: m.content.catResale,
  },
  {
    slug: "reembolso",
    title: m.content.artRefundTitle,
    category: m.content.catRefund,
  },
  {
    slug: "transferir-ingresso",
    title: m.content.artTransferTitle,
    category: m.content.catTicket,
  },
  {
    slug: "meia-entrada",
    title: m.ui.meiaEntradaEDependentes,
    category: m.content.catBuy,
  },
  {
    slug: "qr-nao-funciona",
    title: m.content.artQrTitle,
    category: m.content.catTicket,
  },
];
}

export default function AjudaPage() {
  const { m } = useTranslations();
  const [q, setQ] = useState("");
  const filtered = articles(m).filter(
    (a) =>
      q === "" ||
      a.title.toLowerCase().includes(q.toLowerCase()) ||
      a.category.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <MainLayout>
      <div style={{ maxWidth: 840, margin: "0 auto", padding: "48px 24px 96px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "0 0 8px",
            lineHeight: 0.95,
          }}
        >
          {m.content.helpTitle}
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          {m.content.helpIntro}
        </p>

        <div style={{ position: "relative", marginBottom: 28 }}>
          <Icon.search
            size={18}
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--fg-3)",
            }}
          />
          <input
            className="input"
            placeholder={m.content.helpSearchPlaceholder}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ paddingLeft: 44, height: 48 }}
          />
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          {filtered.map((a) => (
            <Link
              key={a.slug}
              href={`/ajuda/${a.slug}`}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                padding: "14px 18px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                color: "inherit",
                textDecoration: "none",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
                  {a.category}
                </div>
                <div style={{ fontWeight: 600, fontSize: 14, marginTop: 3 }}>{a.title}</div>
              </div>
              <Icon.arrow size={14} style={{ color: "var(--fg-2)" }} />
            </Link>
          ))}
        </div>

        <div
          style={{
            marginTop: 40,
            padding: 24,
            background: "var(--brand-magenta-soft)",
            border: "1px solid var(--brand-magenta-border)",
            borderRadius: 14,
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 16,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{m.content.helpNotFoundTitle}</div>
            <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
              {m.content.helpNotFoundBody}
            </div>
          </div>
          <a href="mailto:ajuda@catraca.app" className="btn btn-primary">
            {m.ui.falarComSuporte}
          </a>
        </div>
      </div>
    </MainLayout>
  );
}
