"use client";

import { useSuspiciousActivity, type SuspiciousActivity } from "@/lib/gate-ops-api";

const KIND_LABEL: Record<SuspiciousActivity["kind"], string> = {
  velocity_anomaly: "Velocidade anômala",
  multi_cpf_same_device: "Múltiplos CPFs · mesmo device",
  resale_price_breach: "Revenda acima do teto",
  bot_signup: "Cadastro automatizado",
  captcha_failure: "Falha no CAPTCHA",
};

const SEVERITY_COLOR: Record<SuspiciousActivity["severity"], string> = {
  low: "var(--info)",
  medium: "var(--warn)",
  high: "var(--danger)",
};

export default function AuditoriaPage() {
  const { data: events = [], isLoading } = useSuspiciousActivity();

  return (
    <div style={{ padding: 32, maxWidth: 1100 }}>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "0 0 8px",
        }}
      >
        Auditoria & anti-fraude
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        Atividades suspeitas detectadas pelos controles automáticos. Atualiza a cada 10s.
      </p>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>Carregando…</div>
      ) : events.length === 0 ? (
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
          Nada suspeito nas últimas 24h.
        </div>
      ) : (
        <div
          style={{
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {events.map((e, i) => (
            <div
              key={e.id}
              style={{
                display: "grid",
                gridTemplateColumns: "70px 240px 1fr 140px",
                gap: 16,
                alignItems: "center",
                padding: "14px 20px",
                borderTop: i === 0 ? "none" : "1px solid var(--line)",
                opacity: e.resolved ? 0.55 : 1,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  padding: "4px 8px",
                  background: "var(--bg-3)",
                  color: SEVERITY_COLOR[e.severity],
                  borderRadius: 6,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  width: "fit-content",
                }}
              >
                {e.severity}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{KIND_LABEL[e.kind]}</span>
              <div style={{ fontSize: 12, color: "var(--fg-1)" }}>
                <b style={{ color: "var(--fg-0)" }}>{e.subject}</b> · {e.context}
              </div>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--fg-2)",
                  textAlign: "right",
                }}
              >
                {new Date(e.at).toLocaleString("pt-BR")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
