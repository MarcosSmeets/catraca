"use client";

import { Icon } from "@/components/ui/Icon";
import { formatCurrency } from "@/lib/mock-data";
import type { Addon } from "@/lib/addons-api";

const ICON: Record<Addon["kind"], React.ReactNode> = {
  parking: <Icon.map size={18} />,
  food: <Icon.ticket size={18} />,
  merch: <Icon.tag size={18} />,
  upgrade: <Icon.spark size={18} />,
};

const LABEL: Record<Addon["kind"], string> = {
  parking: "Estacionamento",
  food: "Alimentação",
  merch: "Loja",
  upgrade: "Upgrade",
};

export function AddonCard({
  addon,
  selected,
  onSelect,
}: {
  addon: Addon;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      style={{
        display: "grid",
        gridTemplateColumns: "36px 1fr auto",
        gap: 14,
        alignItems: "center",
        padding: "14px 16px",
        background: selected ? "var(--brand-magenta-soft)" : "var(--bg-2)",
        border: `1px solid ${selected ? "var(--brand-magenta)" : "var(--line)"}`,
        borderRadius: 12,
        textAlign: "left",
        cursor: "pointer",
        width: "100%",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: "var(--bg-3)",
          display: "grid",
          placeItems: "center",
          color: "var(--brand-magenta)",
        }}
      >
        {ICON[addon.kind]}
      </div>
      <div>
        <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
          {LABEL[addon.kind]}
        </div>
        <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{addon.name}</div>
        {addon.description && (
          <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>{addon.description}</div>
        )}
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 600 }}>
          {formatCurrency(addon.priceCents)}
        </div>
        {addon.inventory !== undefined && addon.inventory <= 10 && (
          <div style={{ fontSize: 10, color: "var(--warn)", marginTop: 2 }}>
            {addon.inventory} restantes
          </div>
        )}
      </div>
    </button>
  );
}
