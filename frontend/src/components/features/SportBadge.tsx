import Icon from "@/components/ui/Icon";
import { SPORTS, type SportKey } from "@/lib/sports";

interface SportBadgeProps {
  sport: SportKey;
  variant?: "soft" | "dot";
  className?: string;
}

export default function SportBadge({ sport, variant = "soft", className }: SportBadgeProps) {
  const meta = SPORTS[sport];
  if (!meta) return null;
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
      className={["badge", `badge-${sport}`, className].filter(Boolean).join(" ")}
    >
      {SportIcon ? <SportIcon size={12} /> : null}
      {meta.label}
    </span>
  );
}
