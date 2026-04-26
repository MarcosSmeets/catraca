import LogoLockup from "./LogoLockup";
import LogoMark from "./LogoMark";

export type LogoVariant = "wordmark" | "lockup" | "mark";

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  priority?: boolean;
  height?: number;
}

const HEIGHTS: Record<LogoVariant, number> = {
  wordmark: 36,
  lockup: 96,
  mark: 48,
};

export default function Logo({ variant = "wordmark", className, height }: LogoProps) {
  const h = height ?? HEIGHTS[variant];
  if (variant === "mark") {
    return <LogoMark size={h} className={className} />;
  }
  return <LogoLockup height={h} className={className} />;
}
