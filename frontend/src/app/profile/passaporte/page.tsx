"use client";

import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { usePassport } from "@/lib/passport-api";

export default function PassaportePage() {
  const { data, isLoading } = usePassport();
  const year = new Date().getFullYear();

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/profile" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          ← Voltar ao perfil
        </Link>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 72px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "16px 0 8px",
            lineHeight: 0.95,
          }}
        >
          Meu passaporte
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32 }}>
          Cada ingresso validado vira uma entrada. Colecione arenas, conquiste badges, bata recordes.
        </p>

        {isLoading ? (
          <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
        ) : !data ? (
          <div style={{ color: "var(--fg-2)" }}>Sem dados ainda.</div>
        ) : (
          <>
            {/* Stats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
                marginBottom: 32,
              }}
            >
              <StatTile label="Jogos" value={data.stats.gamesAttended} />
              <StatTile label="Arenas" value={data.stats.venuesVisited} />
              <StatTile label="Esportes" value={data.stats.sportsTried} />
              {data.stats.bestStreakDays && (
                <StatTile label="Sequência" value={`${data.stats.bestStreakDays}d`} />
              )}
            </div>

            <Link
              href={`/passaporte/wrapped/${year}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: 18,
                background: "linear-gradient(135deg, var(--brand-magenta-soft), var(--bg-1))",
                border: "1px solid var(--brand-magenta-border)",
                borderRadius: 14,
                textDecoration: "none",
                color: "inherit",
                marginBottom: 32,
              }}
            >
              <Icon.spark size={20} style={{ color: "var(--brand-magenta)" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>Catraca Wrapped {year}</div>
                <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
                  Seu ano em ingressos, pronto pra compartilhar.
                </div>
              </div>
              <Icon.arrow size={16} />
            </Link>

            {/* Badges */}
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
              Conquistas
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: 10,
                marginBottom: 32,
              }}
            >
              {data.badges.map((b) => {
                const earned = Boolean(b.earnedAt);
                return (
                  <div
                    key={b.id}
                    style={{
                      padding: 16,
                      background: "var(--bg-2)",
                      border: `1px solid ${earned ? "var(--brand-magenta)" : "var(--line)"}`,
                      borderRadius: 12,
                      opacity: earned ? 1 : 0.55,
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{b.name}</div>
                    <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 4, lineHeight: 1.4 }}>
                      {b.description}
                    </div>
                    {!earned && b.progress !== undefined && b.target !== undefined && (
                      <div style={{ marginTop: 10 }}>
                        <div
                          style={{
                            height: 4,
                            background: "var(--bg-3)",
                            borderRadius: 2,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, (b.progress / b.target) * 100)}%`,
                              height: "100%",
                              background: "var(--brand-magenta)",
                            }}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            fontFamily: "var(--font-mono)",
                            color: "var(--fg-2)",
                            marginTop: 4,
                          }}
                        >
                          {b.progress}/{b.target}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mural */}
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
              Mural de jogos
            </h2>
            {data.history.length === 0 ? (
              <div style={{ color: "var(--fg-2)", padding: 16 }}>Nenhum jogo registrado ainda.</div>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {data.history.map((h) => (
                  <div
                    key={h.ticketId}
                    style={{
                      padding: "12px 16px",
                      background: "var(--bg-2)",
                      border: "1px solid var(--line)",
                      borderRadius: 10,
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>
                        {h.event.homeTeam} × {h.event.awayTeam}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>
                        {h.venue} · {h.event.league}
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: "var(--fg-2)" }}>
                      {new Date(h.at).toLocaleDateString("pt-BR")}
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

function StatTile({ label, value }: { label: string; value: string | number }) {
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
          fontSize: 36,
          color: "var(--brand-magenta)",
          letterSpacing: "0.02em",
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
