"use client";

import { Icon } from "@/components/ui/Icon";
import { SPORTS, type SportKey } from "@/lib/sports";

const SPORT_KEYS: SportKey[] = ["futebol", "basquete", "volei", "futsal"];

export function SportFavoriteGrid({
  selected,
  onToggle,
}: {
  selected: SportKey[];
  onToggle: (sport: SportKey) => void;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
      {SPORT_KEYS.map((k) => {
        const sp = SPORTS[k];
        const active = selected.includes(k);
        const SportIcon = Icon[sp.icon as keyof typeof Icon] ?? Icon.spark;
        return (
          <button
            key={k}
            type="button"
            onClick={() => onToggle(k)}
            aria-pressed={active}
            style={{
              padding: "12px 6px 10px",
              textAlign: "center",
              background: active ? sp.soft : "var(--bg-1)",
              border: `1px solid ${active ? "transparent" : "var(--line)"}`,
              borderRadius: 10,
              cursor: "pointer",
              transition: "background .15s, border-color .15s",
              position: "relative",
              color: "inherit",
            }}
          >
            <SportIcon size={22} style={{ color: active ? sp.color : "var(--fg-2)" }} />
            <div
              style={{
                fontSize: 10,
                marginTop: 6,
                color: active ? sp.color : "var(--fg-2)",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {sp.label}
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
                  background: sp.color,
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
