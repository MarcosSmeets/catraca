"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import type { Messages } from "@/lib/i18n";
import React from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";

function articles(m: Messages): Record<string, { title: string; category: string; body: string[] }> {
  return {
  "como-comprar": {
    title: m.content.artBuyTitle,
    category: m.content.catBuy,
    body: [
      m.content.artBuyP1,
      m.content.artBuyP2,
      m.content.artBuyP3,
    ],
  },
  "revenda-funciona": {
    title: m.content.artResaleTitle,
    category: m.content.catResale,
    body: [
      m.content.artResaleP1,
      m.content.artResaleP2,
      m.content.artResaleP3,
    ],
  },
  reembolso: {
    title: m.content.artRefundTitle,
    category: m.content.catRefund,
    body: [
      m.content.artRefundP1,
      m.content.artRefundP2,
      m.content.artRefundP3,
    ],
  },
  "transferir-ingresso": {
    title: m.content.artTransferTitle,
    category: m.content.catTicket,
    body: [
      m.content.artTransferP1,
      m.content.artTransferP2,
      m.content.artTransferP3,
    ],
  },
  "meia-entrada": {
    title: m.ui.meiaEntradaEDependentes,
    category: m.content.catBuy,
    body: [
      m.content.artHalfPriceP1,
      m.content.artHalfPriceP2,
      m.content.artHalfPriceP3,
    ],
  },
  "qr-nao-funciona": {
    title: m.content.artQrTitle,
    category: m.content.catTicket,
    body: [
      m.content.artQrP1,
      m.content.artQrP2,
      m.ui.persistindoOProblemaProcureA,
    ],
  },
};
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default function AjudaArticlePage({ params }: Props) {
  const { m } = useTranslations();
  const { slug } = React.use(params);
  const article = articles(m)[slug];

  if (!article) {
    return (
      <MainLayout>
        <div style={{ padding: 48, textAlign: "center" }}>
          <h1>{m.content.helpArticleNotFound}</h1>
          <Link href="/ajuda">{m.content.helpBackToCenter}</Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <article style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/ajuda" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          {m.content.helpBackLink}
        </Link>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginTop: 20 }}>
          {article.category}
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 56px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "8px 0 24px",
            lineHeight: 0.95,
          }}
        >
          {article.title}
        </h1>
        {article.body.map((p, i) => (
          <p
            key={i}
            style={{
              color: "var(--fg-1)",
              fontSize: 15,
              lineHeight: 1.7,
              marginBottom: 16,
            }}
          >
            {p}
          </p>
        ))}
      </article>
    </MainLayout>
  );
}
