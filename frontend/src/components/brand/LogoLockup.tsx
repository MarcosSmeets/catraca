import LogoMark from "./LogoMark";

interface LogoLockupProps {
  height?: number;
  color?: string;
  accent?: string;
  className?: string;
}

export default function LogoLockup({
  height = 24,
  color = "var(--fg-0)",
  accent = "var(--brand-magenta)",
  className,
}: LogoLockupProps) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: 10, height }}
    >
      <LogoMark size={Math.round(height * 1.15)} color={color} accent={accent} />
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontSize: height * 0.92,
          letterSpacing: "0.04em",
          fontWeight: 500,
          lineHeight: 1,
          color,
          textTransform: "uppercase",
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        Catraca<span style={{ color: accent }}>.</span>
      </span>
    </span>
  );
}
