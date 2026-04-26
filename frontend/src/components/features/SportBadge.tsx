import Icon from "@/components/ui/Icon";
import { SPORTS, getSportKey, type SportKey } from "@/lib/sports";

interface SportBadgeProps {
  sport: SportKey | string;
  variant?: "soft" | "dot";
  className?: string;
}

export default function SportBadge({ sport, variant = "soft", className }: SportBadgeProps) {
  const key = getSportKey(sport);
  if (!key) return null;
  const meta = SPORTS[key];
  const SportIcon = Icon[meta.icon];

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
            background: meta.color,
          }}
        />
        {meta.label}
      </span>
    );
  }

  return (
    <span
      className={["badge", `badge-${key}`, className].filter(Boolean).join(" ")}
    >
      {SportIcon ? <SportIcon size={12} /> : null}
      {meta.label}
    </span>
  );
}
