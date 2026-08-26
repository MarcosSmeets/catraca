"use client";

import { t } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { Icon } from "@/components/ui/Icon";

interface Item {
  label: string;
  done: boolean;
}

export function CompletionCard({ items }: { items: Item[] }) {
  const { m } = useTranslations();
  const doneCount = items.filter((i) => i.done).length;
  const pct = items.length === 0 ? 0 : Math.round((doneCount / items.length) * 100);
  return (
    <div className="card" style={{ padding: 22 }}>
      <div className="t-eyebrow">{m.account.profileTab}</div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 22,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          marginTop: 4,
        }}
      >
        {m.account.completeProfile}
      </div>
      <div style={{ marginTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: "var(--fg-2)", fontFamily: "var(--font-mono)" }}>PROGRESSO</span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              color: "var(--brand-magenta)",
              letterSpacing: "0.02em",
            }}
          >
            {pct}
            <span style={{ fontSize: 14 }}>%</span>
          </span>
        </div>
        <div style={{ height: 6, background: "var(--bg-3)", borderRadius: 3, overflow: "hidden" }}>
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              background: "var(--brand-magenta)",
              borderRadius: 3,
              transition: "width .3s",
            }}
          />
        </div>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: "20px 0 0", display: "grid", gap: 10 }}>
        {items.map((it, i) => (
          <li
            key={it.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              color: it.done ? "var(--fg-0)" : "var(--fg-2)",
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: it.done ? "var(--success-soft)" : "var(--bg-3)",
                color: it.done ? "var(--success)" : "var(--fg-3)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              {it.done ? (
                <Icon.check size={11} stroke={3} />
              ) : (
                <span style={{ fontSize: 9, fontFamily: "var(--font-mono)" }}>{i + 1}</span>
              )}
            </span>
            <span style={{ flex: 1 }}>{it.label}</span>
            {!it.done && <Icon.chevron size={12} style={{ color: "var(--fg-3)" }} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LoyaltyCard({ purchased, target = 3 }: { purchased: number; target?: number }) {
  const { m } = useTranslations();
  const filled = Math.min(purchased, target);
  return (
    <div
      className="card"
      style={{
        padding: 22,
        borderColor: "var(--brand-magenta-border)",
        background: "linear-gradient(180deg, var(--brand-magenta-soft) 0%, transparent 100%)",
      }}
    >
      <Icon.heart size={22} style={{ color: "var(--brand-magenta)", marginBottom: 10 }} />
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 20,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
        }}
      >
        {m.account.supporterTitle}
      </div>
      <div style={{ fontSize: 12, color: "var(--fg-1)", marginTop: 6, lineHeight: 1.5 }}>
        {t(m.account.completionReward, { target })}
      </div>
      <div style={{ marginTop: 14, display: "flex", gap: 4 }}>
        {Array.from({ length: target }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: i < filled ? "var(--brand-magenta)" : "var(--bg-3)",
            }}
          />
        ))}
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 8, fontFamily: "var(--font-mono)" }}>
        {filled}/{target} {m.ui.falta} {Math.max(target - filled, 0)} {target - filled === 1 ? "ingresso" : "ingressos"}
      </div>
    </div>
  );
}
