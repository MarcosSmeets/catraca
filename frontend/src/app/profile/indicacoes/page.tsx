"use client";

import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useReferralSummary } from "@/lib/referral-api";
import { share } from "@/lib/share";
import { formatCurrency } from "@/lib/mock-data";

export default function IndicacoesPage() {
  const { data, isLoading } = useReferralSummary();

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = data ? `${origin}/cadastro?ref=${data.code}` : "";

  async function handleShare() {
    const result = await share({
      title: "Compre ingressos com desconto na Catraca",
      text: `Use meu código e ganhe ${formatCurrency(data?.rewardCents ?? 0)} no primeiro ingresso.`,
      url: link,
    });
    if (result === "copied") toast.success("Link copiado.");
    else if (result === "shared") toast.success("Compartilhado.");
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/profile" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          ← Voltar ao perfil
        </Link>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "14px 0 8px",
            lineHeight: 0.95,
          }}
        >
          Indique & ganhe
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32, maxWidth: 560 }}>
          {data
            ? `Ganhe ${formatCurrency(data.rewardCents)} de crédito para cada amigo que comprar o primeiro ingresso pela Catraca usando seu link. Eles também ganham.`
            : "Ganhe crédito para cada amigo que comprar o primeiro ingresso."}
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
        ) : !data ? (
          <div style={{ color: "var(--fg-2)" }}>Erro ao carregar dados.</div>
        ) : (
          <>
            <div
              style={{
                padding: 24,
                background: "linear-gradient(135deg, var(--brand-magenta-soft), var(--bg-1))",
                border: "1px solid var(--brand-magenta-border)",
                borderRadius: 14,
                marginBottom: 24,
              }}
            >
              <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
                Seu código
              </div>
              <code
                style={{
                  display: "block",
                  fontFamily: "var(--font-mono)",
                  fontSize: 28,
                  fontWeight: 700,
                  marginTop: 6,
                }}
              >
                {data.code}
              </code>
              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 8,
                  wordBreak: "break-all",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                  color: "var(--fg-2)",
                }}
              >
                {link}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    navigator.clipboard.writeText(link).then(() => toast.success("Link copiado."));
                  }}
                >
                  Copiar link
                </button>
                <button type="button" className="btn btn-primary" onClick={handleShare}>
                  <Icon.share size={14} /> Compartilhar
                </button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10,
                marginBottom: 32,
              }}
            >
              <Stat label="Convidados" value={data.invitedCount} />
              <Stat label="Converteram" value={data.convertedCount} />
              <Stat label="Ganho" value={formatCurrency(data.earnedCents)} accent />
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
              Últimas indicações
            </h2>
            {data.referrals.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  background: "var(--bg-2)",
                  border: "1px dashed var(--line)",
                  borderRadius: 12,
                  color: "var(--fg-2)",
                  textAlign: "center",
                  fontSize: 13,
                }}
              >
                Nenhum amigo convidado ainda. Compartilhe seu link!
              </div>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {data.referrals.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      padding: "12px 16px",
                      background: "var(--bg-2)",
                      border: "1px solid var(--line)",
                      borderRadius: 10,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.name ?? r.email ?? "Convidado"}</div>
                      <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                        {new Date(r.at).toLocaleDateString("pt-BR")}
                      </div>
                    </div>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        padding: "4px 8px",
                        background: "var(--bg-3)",
                        color:
                          r.status === "purchased"
                            ? "var(--success)"
                            : r.status === "signed_up"
                              ? "var(--brand-magenta)"
                              : "var(--fg-2)",
                        borderRadius: 6,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        alignSelf: "center",
                      }}
                    >
                      {r.status === "purchased"
                        ? "Convertido"
                        : r.status === "signed_up"
                          ? "Cadastrou"
                          : "Convidado"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div
      style={{
        padding: 18,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 12,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 30,
          letterSpacing: "0.02em",
          color: accent ? "var(--brand-magenta)" : "var(--fg-0)",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "var(--fg-2)",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          marginTop: 6,
        }}
      >
        {label}
      </div>
    </div>
  );
}
