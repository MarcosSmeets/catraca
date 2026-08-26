"use client";

import type { Messages } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";

export type AccessibilityKind = "wheelchair" | "reduced_mobility" | "visual" | "autism" | "other";

export interface AccessibilityInfo {
  kind: AccessibilityKind;
  companions: number;
  notes?: string;
}

function kindLabels(m: Messages): Record<AccessibilityKind, string> {
  return {
    wheelchair: m.event.accessWheelchair,
    reduced_mobility: m.event.accessReducedMobility,
    visual: m.event.accessVisual,
    autism: m.event.accessAutism,
    other: m.event.accessOther,
  };
}

export function AccessibilityForm({
  value,
  onChange,
}: {
  value?: AccessibilityInfo;
  onChange: (info: AccessibilityInfo | null) => void;
}) {
  const { m } = useTranslations();
  const KIND_LABEL = kindLabels(m);
  const [enabled, setEnabled] = useState<boolean>(Boolean(value));
  const [kind, setKind] = useState<AccessibilityKind>(value?.kind ?? "wheelchair");
  const [companions, setCompanions] = useState<number>(value?.companions ?? 1);
  const [notes, setNotes] = useState(value?.notes ?? "");

  function update(patch: Partial<AccessibilityInfo> & { enabled?: boolean }) {
    const next = patch.enabled !== undefined ? patch.enabled : enabled;
    if (!next) {
      setEnabled(false);
      onChange(null);
      return;
    }
    setEnabled(true);
    onChange({
      kind: patch.kind ?? kind,
      companions: patch.companions ?? companions,
      notes: (patch.notes ?? notes) || undefined,
    });
  }

  return (
    <div
      style={{
        padding: 18,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 12,
      }}
    >
      <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => update({ enabled: e.target.checked })}
        />
        <span style={{ fontWeight: 600, fontSize: 14 }}>{m.event.accessSeat}</span>
      </label>

      {enabled && (
        <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
          <div>
            <label className="field-label">Tipo de acessibilidade</label>
            <select
              className="input"
              value={kind}
              onChange={(e) => {
                const v = e.target.value as AccessibilityKind;
                setKind(v);
                update({ kind: v });
              }}
            >
              {(Object.keys(KIND_LABEL) as AccessibilityKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 12 }}>
            <div>
              <label className="field-label">Acompanhantes</label>
              <input
                type="number"
                min={0}
                max={3}
                className="input"
                value={companions}
                onChange={(e) => {
                  const v = parseInt(e.target.value) || 0;
                  setCompanions(v);
                  update({ companions: v });
                }}
              />
            </div>
            <div>
              <label className="field-label">{m.event.accessNotes}</label>
              <input
                className="input"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  update({ notes: e.target.value });
                }}
                placeholder="Ex: preciso acesso sem escadas"
              />
            </div>
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-2)" }}>
            {m.event.accessCompanionFree}
          </div>
        </div>
      )}
    </div>
  );
}
