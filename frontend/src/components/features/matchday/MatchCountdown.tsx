"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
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
  const { m } = useTranslations();
  const target = useMemo(() => (typeof to === "string" ? new Date(to) : to), [to]);
  const [value, setValue] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setValue(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (value.done) {
    return <span className={`countdown-done${compact ? " is-compact" : ""}`}>{m.event.countdownStarted}</span>;
  }

  const cells: Array<[number, string]> = [
    [value.days, "D"],
    [value.hours, "H"],
    [value.minutes, "M"],
    [value.seconds, "S"],
  ];

  return (
    <div className={`countdown${compact ? " is-compact" : ""}`}>
      {cells.map(([v, l]) => (
        <div key={l} className="countdown-cell">
          <span className="countdown-num">{v.toString().padStart(2, "0")}</span>
          <span className="countdown-label">{l}</span>
        </div>
      ))}
    </div>
  );
}
