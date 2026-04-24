"use client";

import { useEffect, useMemo, useState } from "react";

function diff(to: Date) {
  const ms = to.getTime() - Date.now();
  const clamped = Math.max(0, ms);
  const s = Math.floor(clamped / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: ms <= 0,
  };
}

export function MatchCountdown({ to, compact }: { to: string | Date; compact?: boolean }) {
  const target = useMemo(() => (typeof to === "string" ? new Date(to) : to), [to]);
  const [value, setValue] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setValue(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (value.done) {
    return (
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontSize: compact ? 22 : 42,
          letterSpacing: "0.04em",
          color: "var(--success)",
        }}
      >
        COMEÇOU
      </span>
    );
  }

  const cells: Array<[number, string]> = [
    [value.days, "D"],
    [value.hours, "H"],
    [value.minutes, "M"],
    [value.seconds, "S"],
  ];

  return (
    <div style={{ display: "flex", gap: compact ? 8 : 16, alignItems: "baseline" }}>
      {cells.map(([v, l]) => (
        <div key={l} style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: compact ? 22 : 48,
              lineHeight: 0.9,
              letterSpacing: "0.02em",
              color: "var(--fg-0)",
              minWidth: compact ? 24 : 48,
              textAlign: "center",
            }}
          >
            {v.toString().padStart(2, "0")}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: compact ? 9 : 11,
              color: "var(--fg-2)",
              letterSpacing: "0.12em",
            }}
          >
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}
