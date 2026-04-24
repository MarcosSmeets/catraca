"use client";

import { useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";

const ARTICLES = [
  {
    slug: "como-comprar",
    title: "Como comprar um ingresso",
    category: "Compra",
  },
  {
    slug: "revenda-funciona",
    title: "Como funciona a revenda",
    category: "Revenda",
  },
  {
    slug: "reembolso",
    title: "Como solicitar reembolso",
    category: "Reembolso",
  },
  {
    slug: "transferir-ingresso",
    title: "Transferir ingresso para amigo",
    category: "Ingresso",
  },
  {
    slug: "meia-entrada",
    title: "Meia-entrada e dependentes",
    category: "Compra",
  },
  {
    slug: "qr-nao-funciona",
    title: "QR não está funcionando na portaria",
    category: "Ingresso",
  },
];

export default function AjudaPage() {
  const [q, setQ] = useState("");
  const filtered = ARTICLES.filter(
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
          Central de ajuda
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 28 }}>
          Busque por tópicos ou entre em contato com nosso suporte.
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
            placeholder="O que você está procurando?"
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
            <div style={{ fontWeight: 600, fontSize: 14 }}>Não achou o que procurava?</div>
            <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
              Fale com a gente — resposta em até 24h úteis.
            </div>
          </div>
          <a href="mailto:ajuda@catraca.app" className="btn btn-primary">
            Falar com suporte
          </a>
        </div>
      </div>
    </MainLayout>
  );
}
