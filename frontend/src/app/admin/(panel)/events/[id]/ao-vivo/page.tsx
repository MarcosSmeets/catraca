"use client";

import type { Messages } from "@/lib/i18n";
import { formatNumberLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React from "react";
import Link from "next/link";
import { useLiveOccupancy } from "@/lib/gate-ops-api";

interface Props {
  params: Promise<{ id: string }>;
}

const STATUS_COLOR: Record<string, string> = {
  ok: "var(--success)",
  slow: "var(--warn)",
  congested: "var(--danger)",
  idle: "var(--fg-3)",
};

function statusLabel(m: Messages): Record<string, string> {
    return {
  ok: m.admin.fluindo,
  slow: m.admin.lento,
  congested: m.admin.congestionado,
  idle: m.admin.vazio,
};
}

export default function LiveEventPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const STATUS_LABEL = statusLabel(m);
  const { id } = React.use(params);
  const { data, isLoading } = useLiveOccupancy(id);

  return (
    <div style={{ padding: 32, maxWidth: 1200 }}>
      <Link href={`/admin/events/${id}`} style={{ fontSize: 12, color: "var(--fg-2)" }}>
        {m.admin.voltarAoEvento}
      </Link>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "16px 0 8px",
        }}
      >
        {m.admin.portariaAoVivo}
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 24 }}>
        {m.admin.atualizacaoACada5Segundos}
      </p>

      {isLoading ? (
        <div style={{ color: "var(--fg-2)" }}>{m.admin.conectando}</div>
      ) : !data ? (
        <div style={{ color: "var(--fg-2)" }}>{m.admin.semDadosParaEsteEvento}</div>
      ) : (
        <>
          {/* Top stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
              marginBottom: 32,
            }}
          >
            <SummaryTile
              label={m.admin.ocupacaoTotal}
              value={`${Math.round((data.totalCheckedIn / data.totalCapacity) * 100)}%`}
              sub={`${formatNumberLocale(data.totalCheckedIn, locale)} / ${formatNumberLocale(data.totalCapacity, locale)}`}
            />
            <SummaryTile
              label={m.admin.tempoMedio}
              value={`${data.avgEntryTimeSeconds}s`}
              sub={m.admin.porScanNoEvento}
            />
            <SummaryTile
              label={m.admin.portoes}
              value={data.gates.length}
              sub={`${data.gates.filter((g) => g.status === "congested").length} congestionados`}
              alert={data.gates.some((g) => g.status === "congested")}
            />
          </div>

          {/* Heatmap */}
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
            {m.admin.porPortao}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 10,
            }}
          >
            {data.gates.map((g) => {
              const pct = Math.min(100, Math.round((g.checkedIn / Math.max(1, g.capacity)) * 100));
              return (
                <div
                  key={g.gateId}
                  style={{
                    padding: 16,
                    background: "var(--bg-2)",
                    border: `1px solid ${g.status === "congested" ? "var(--danger)" : "var(--line)"}`,
                    borderRadius: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{g.gateLabel}</div>
                      {g.sectionLabel && (
                        <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2 }}>
                          {g.sectionLabel}
                        </div>
                      )}
                    </div>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        padding: "3px 8px",
                        background: "var(--bg-3)",
                        color: STATUS_COLOR[g.status],
                        borderRadius: 4,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {STATUS_LABEL[g.status]}
                    </span>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        height: 8,
                        background: "var(--bg-3)",
                        borderRadius: 4,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: STATUS_COLOR[g.status],
                          transition: "width 0.3s",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                      marginTop: 10,
                      fontSize: 11,
                      color: "var(--fg-2)",
                    }}
                  >
                    <span>
                      <b style={{ color: "var(--fg-0)" }}>
                        {formatNumberLocale(g.checkedIn, locale)}
                      </b>
                      /{formatNumberLocale(g.capacity, locale)}
                    </span>
                    <span style={{ textAlign: "right" }}>
                      ⏱ {g.avgScanSeconds}s
                      {g.queueLength !== undefined && g.queueLength > 0 && (
                        <> · 🧍 {g.queueLength}</>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function SummaryTile({
  label,
  value,
  sub,
  alert,
}: {
  label: string;
  value: string | number;
  sub?: string;
  alert?: boolean;
}) {
  return (
    <div
      style={{
        padding: 20,
        background: "var(--bg-2)",
        border: `1px solid ${alert ? "var(--danger)" : "var(--line)"}`,
        borderRadius: 12,
      }}
    >
      <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 32,
          letterSpacing: "0.02em",
          marginTop: 4,
          color: alert ? "var(--danger)" : "var(--fg-0)",
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 3 }}>{sub}</div>
      )}
    </div>
  );
}
