"use client";

import Icon from "@/components/ui/Icon";
import { SPORTS, getSportKey, getSportMeta, type SportKey } from "@/lib/sports";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { sportLabelLocale } from "@/lib/i18n";

interface SportBadgeProps {
  sport: SportKey | string;
  variant?: "soft" | "dot";
  className?: string;
}

export default function SportBadge({ sport, variant = "soft", className }: SportBadgeProps) {
  const { locale } = useTranslations();
  const key = getSportKey(sport);
  if (!key) return null;
  // A sport published in the catalog may have no curated visuals yet; fall back
  // to the neutral treatment rather than crashing on an unknown key.
  const meta = SPORTS[key] ?? getSportMeta(key);
  const SportIcon = meta ? Icon[meta.icon] : null;
  const label = sportLabelLocale(key, locale);

  if (variant === "dot") {
    return (
      <span
        className={className}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          fontSize: 13,
          color: "var(--fg-1)",
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: meta?.color ?? "var(--fg-2)",
          }}
        />
        {label}
      </span>
    );
  }

  return (
    <span
      className={["badge", `badge-${key}`, className].filter(Boolean).join(" ")}
    >
      {SportIcon ? <SportIcon size={12} /> : null}
      {label}
    </span>
  );
}
