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
  const trendColor =
    trend && trend.startsWith("+") ? "var(--success)" : trend === "↗" ? "var(--success)" : "var(--fg-2)";
  const display = value === undefined ? "—" : typeof value === "number" ? value.toLocaleString("pt-BR") : value;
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
