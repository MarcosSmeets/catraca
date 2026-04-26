interface LogoMarkProps {
  size?: number;
  color?: string;
  accent?: string;
  className?: string;
}

export default function LogoMark({
  size = 32,
  color = "currentColor",
  accent = "var(--brand-magenta)",
  className,
}: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="14" y="22" width="4" height="8" rx="1.5" fill={color} />
      <circle cx="16" cy="16" r="3" fill={accent} />
      <rect x="15" y="4" width="2" height="9" rx="1" fill={color} transform="rotate(0 16 16)" />
      <rect x="15" y="4" width="2" height="9" rx="1" fill={color} transform="rotate(120 16 16)" />
      <rect x="15" y="4" width="2" height="9" rx="1" fill={color} transform="rotate(240 16 16)" />
      <circle cx="16" cy="5" r="1.3" fill={color} />
      <circle cx="6.5" cy="21.5" r="1.3" fill={color} />
      <circle cx="25.5" cy="21.5" r="1.3" fill={color} />
    </svg>
  );
}
