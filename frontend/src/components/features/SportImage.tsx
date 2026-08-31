import type { ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { SPORTS, getSportKey, type SportKey, FALLBACK_SPORT_META } from "@/lib/sports";

interface SportImageProps {
  sport?: SportKey | string;
  label?: string;
  aspect?: string;
  radius?: number;
  children?: ReactNode;
  className?: string;
}

export default function SportImage({
  sport = "futebol",
  label,
  aspect = "16/9",
  radius = 12,
  children,
  className,
}: SportImageProps) {
  const key = getSportKey(sport) ?? "futebol";
  const meta = SPORTS[key] ?? FALLBACK_SPORT_META;
  const color = meta?.color ?? "var(--brand-magenta)";
  const soft = meta?.soft ?? "var(--bg-3)";
  const SportIcon = meta ? Icon[meta.icon] : null;

  return (
    <div
      className={className}
      style={{
        position: "relative",
        aspectRatio: aspect,
        width: "100%",
        borderRadius: radius,
        overflow: "hidden",
        background: `linear-gradient(135deg, ${soft} 0%, var(--bg-2) 100%)`,
        border: "1px solid var(--line)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `repeating-linear-gradient(135deg, ${color}18 0 2px, transparent 2px 14px)`,
        }}
      />
      {SportIcon ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.22,
            color,
          }}
        >
          <SportIcon size={120} stroke={1.2} />
        </div>
      ) : null}
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "var(--fg-2)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            background: "oklch(0 0 0 / 0.5)",
            padding: "4px 8px",
            borderRadius: 4,
          }}
        >
          {label}
        </div>
      ) : null}
      {children}
    </div>
  );
}
