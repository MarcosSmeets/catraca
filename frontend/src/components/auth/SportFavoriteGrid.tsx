"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useQuery } from "@tanstack/react-query";
import { Icon } from "@/components/ui/Icon";
import { getSportMeta, type SportKey } from "@/lib/sports";
import { listPublicSports } from "@/lib/admin-api";

export function SportFavoriteGrid({
  selected,
  onToggle,
}: {
  selected: SportKey[];
  onToggle: (sport: SportKey) => void;
}) {
  const { m } = useTranslations();
  const { data: sports = [] } = useQuery({
    queryKey: ["catalog-sports", "public"],
    queryFn: listPublicSports,
    staleTime: 60_000,
  });

  if (sports.length === 0) {
    return (
      <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>{m.common.loadingSports}</p>
    );
  }

  const cols = Math.min(Math.max(sports.length, 1), 4);

  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
      {sports.map((s) => {
        const k = s.slug as SportKey;
        const meta = getSportMeta(k) ?? {
          label: s.label,
          color: "var(--brand-magenta)",
          soft: "var(--bg-3)",
          icon: "spark" as const,
        };
        const active = selected.includes(k);
        const iconKey = (s.icon || meta.icon) as keyof typeof Icon;
        const SportIcon = Icon[iconKey] ?? Icon.spark;
        return (
          <button
            key={k}
            type="button"
            onClick={() => onToggle(k)}
            aria-pressed={active}
            style={{
              padding: "12px 6px 10px",
              textAlign: "center",
              background: active ? meta.soft : "var(--bg-1)",
              border: `1px solid ${active ? "transparent" : "var(--line)"}`,
              borderRadius: 10,
              cursor: "pointer",
              transition: "background .15s, border-color .15s",
              position: "relative",
              color: "inherit",
            }}
          >
            <SportIcon size={22} style={{ color: active ? meta.color : "var(--fg-2)" }} />
            <div
              style={{
                fontSize: 10,
                marginTop: 6,
                color: active ? meta.color : "var(--fg-2)",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {s.label}
            </div>
            {active && (
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: meta.color,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Icon.check size={9} stroke={3} style={{ color: "oklch(0.15 0 0)" }} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
