"use client";

import type { Messages } from "@/lib/i18n";
import { formatDateOnlyLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import type { RefundStatus } from "@/lib/refund-api";

function refundStages(m: Messages): { key: RefundStatus; label: string }[] {
  return [
    { key: "REQUESTED", label: m.tickets.refundStageRequested },
    { key: "REVIEWING", label: m.tickets.refundStageReviewing },
    { key: "APPROVED", label: m.tickets.refundStageApproved },
    { key: "REFUNDED", label: m.tickets.refundStageRefunded },
  ];
}

export function RefundTimeline({
  status,
  events,
}: {
  status: RefundStatus;
  events: Array<{ status: RefundStatus; at: string }>;
}) {
  const { locale, m } = useTranslations();
  const STAGES = refundStages(m);
  if (status === "REJECTED") {
    return (
      <div
        style={{
          padding: 14,
          background: "var(--danger-soft)",
          border: "1px solid oklch(0.66 0.21 25 / 0.3)",
          borderRadius: 10,
          fontSize: 13,
          color: "var(--danger)",
        }}
      >
        {m.tickets.refundRejected}
      </div>
    );
  }

  const currentIndex = STAGES.findIndex((s) => s.key === status);

  return (
    <ol
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`,
        gap: 0,
        margin: 0,
        padding: 0,
        listStyle: "none",
      }}
    >
      {STAGES.map((stage, i) => {
        const reached = i <= currentIndex;
        const active = i === currentIndex;
        const event = events.find((e) => e.status === stage.key);
        return (
          <li
            key={stage.key}
            style={{
              position: "relative",
              paddingTop: 24,
              textAlign: "center",
              color: reached ? "var(--fg-0)" : "var(--fg-3)",
            }}
          >
            {i < STAGES.length - 1 && (
              <div
                style={{
                  position: "absolute",
                  top: 9,
                  left: "50%",
                  width: "100%",
                  height: 2,
                  background: i < currentIndex ? "var(--brand-magenta)" : "var(--line)",
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: reached ? "var(--brand-magenta)" : "var(--bg-3)",
                border: `2px solid ${reached ? "var(--brand-magenta)" : "var(--line)"}`,
                boxShadow: active ? "0 0 0 6px oklch(0.68 0.22 350 / 0.2)" : "none",
              }}
            />
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{stage.label}</div>
            {event && (
              <div
                style={{
                  fontSize: 10,
                  color: "var(--fg-2)",
                  marginTop: 2,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {formatDateOnlyLocale(event.at, locale)}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
