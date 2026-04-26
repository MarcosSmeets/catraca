"use client";

import React from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useWrapped } from "@/lib/passport-api";
import { share } from "@/lib/share";
import { toast } from "sonner";

interface Props {
  params: Promise<{ year: string }>;
}

export default function WrappedPage({ params }: Props) {
  const { year } = React.use(params);
  const yearNum = parseInt(year);
  const { data, isLoading } = useWrapped(yearNum);

  async function handleShare() {
    const result = await share({
      title: `Meu ${yearNum} na Catraca`,
      text: `${data?.highlights[0]?.value ?? ""} — meu ano em ingressos.`,
      url: typeof window !== "undefined" ? window.location.href : "",
    });
    if (result === "copied") toast.success("Link copiado.");
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/profile/passaporte" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          ← Voltar
        </Link>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)", marginTop: 24 }}>Carregando…</div>
        ) : !data ? (
          <div style={{ color: "var(--fg-2)", marginTop: 24 }}>Sem dados para {yearNum}.</div>
        ) : (
          <div
            style={{
              marginTop: 24,
              padding: 40,
              background:
                "linear-gradient(135deg, var(--brand-magenta) 0%, var(--sport-futebol) 100%)",
              borderRadius: 28,
              color: "white",
              textAlign: "center",
              boxShadow: "0 20px 60px oklch(0 0 0 / 0.4)",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 12,
                letterSpacing: "0.2em",
                opacity: 0.85,
              }}
            >
              CATRACA WRAPPED
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 120,
                lineHeight: 0.9,
                letterSpacing: "0.02em",
                margin: "12px 0 40px",
              }}
            >
              {yearNum}
            </div>

            <div
              style={{
                display: "grid",
                gap: 14,
                textAlign: "left",
                marginBottom: 40,
              }}
            >
              {data.highlights.map((h, i) => (
                <div
                  key={i}
                  style={{
                    padding: 18,
                    background: "oklch(0 0 0 / 0.25)",
                    borderRadius: 14,
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                      letterSpacing: "0.12em",
                      opacity: 0.85,
                      textTransform: "uppercase",
                    }}
                  >
                    {h.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 28,
                      letterSpacing: "0.02em",
                      marginTop: 4,
                    }}
                  >
                    {h.value}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="btn"
              style={{
                background: "white",
                color: "oklch(0.08 0 0)",
                padding: "12px 24px",
                borderRadius: 999,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon.share size={16} /> Compartilhar
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
