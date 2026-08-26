"use client";

type Score = 0 | 1 | 2 | 3 | 4;

export function scorePassword(pw: string): Score {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;
  return Math.min(score, 4) as Score;
}

const LABELS: Record<Score, { text: string; color: string }> = {
  0: { text: "—", color: "var(--fg-3)" },
  1: { text: "FRACA", color: "var(--danger)" },
  2: { text: "REGULAR", color: "var(--warn)" },
  3: { text: "BOA", color: "var(--success)" },
  4: { text: "FORTE", color: "var(--success)" },
};

export function PasswordStrength({ password }: { password: string }) {
  const { m } = useTranslations();
  const score = scorePassword(password);
  const label = LABELS[score];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginTop: 8 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              height: 3,
              borderRadius: 2,
              background: i <= score ? label.color : "var(--bg-4)",
              transition: "background .15s",
            }}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: 11,
          color: "var(--fg-2)",
          marginTop: 6,
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.04em",
        }}
      >
        {m.common.passwordStrength} <span style={{ color: label.color, fontWeight: 700 }}>{label.text}</span> {m.common.passwordRule}
      </div>
    </div>
  );
}
import { useTranslations } from "@/components/i18n/LocaleProvider";

