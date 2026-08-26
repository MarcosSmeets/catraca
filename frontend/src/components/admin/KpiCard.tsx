"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatNumberLocale } from "@/lib/i18n";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function KpiCard({
  label,
  value,
  trend,
  accent,
  href,
  cta,
}: {
  label: string;
  value: string | number | undefined;
  trend?: string;
  accent?: "magenta" | "success";
  href?: string;
  cta?: string;
}) {
  const { locale } = useTranslations();
  const trendColor =
    trend && trend.startsWith("+") ? "var(--success)" : trend === "↗" ? "var(--success)" : "var(--fg-2)";
  const display = value === undefined ? "—" : typeof value === "number" ? formatNumberLocale(value, locale) : value;
  return (
    <div className={`card admin-kpi-card${accent === "magenta" ? " admin-kpi-card--accent" : ""}`}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span className="t-eyebrow" style={{ fontSize: 10 }}>
          {label}
        </span>
        {trend && (
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: trendColor }}>{trend}</span>
        )}
      </div>
      <div className="admin-kpi-card__value">{display}</div>
      {href && cta && (
        <Link href={href} className="admin-kpi-card__link">
          {cta} <Icon.chevron size={11} />
        </Link>
      )}
    </div>
  );
}
