import type { ReactNode } from "react";

export type BadgeVariant =
  | "default"
  | "magenta"
  | "magenta-soft"
  | "success"
  | "warn"
  | "danger"
  | "info"
  | "ghost"
  | "futebol"
  | "basquete"
  | "volei"
  | "futsal"
  // legacy aliases
  | "vibe"
  | "status"
  | "outline";

interface BadgeProps {
  label?: string;
  children?: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  default: "",
  magenta: "badge-magenta",
  "magenta-soft": "badge-magenta-soft",
  success: "badge-success",
  warn: "badge-warn",
  danger: "badge-danger",
  info: "badge-info",
  ghost: "badge-ghost",
  futebol: "badge-futebol",
  basquete: "badge-basquete",
  volei: "badge-volei",
  futsal: "badge-futsal",
  // legacy aliases mapped to closest equivalents
  vibe: "badge-magenta",
  status: "",
  outline: "badge-ghost",
};

export default function Badge({ label, children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span className={["badge", VARIANT_CLASS[variant], className].filter(Boolean).join(" ")}>
      {children ?? label}
    </span>
  );
}
