import type { ReactNode } from "react";
import Link from "next/link";
import Button from "./Button";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export default function EmptyState({ icon, title, description, action, className = "" }: EmptyStateProps) {
  return (
    <div
      className={["card flex flex-col items-center text-center", className].filter(Boolean).join(" ")}
      style={{ padding: "72px 32px", gap: 12 }}
    >
      {icon ? <div style={{ color: "var(--fg-3)", marginBottom: 4 }}>{icon}</div> : null}
      <p className="t-display" style={{ fontSize: 22, color: "var(--fg-2)", margin: 0 }}>
        {title}
      </p>
      {description ? (
        <p style={{ fontSize: "var(--t-sm)", color: "var(--fg-2)", maxWidth: 420, margin: 0 }}>
          {description}
        </p>
      ) : null}
      {action ? (
        <div style={{ marginTop: 12 }}>
          {action.href ? (
            <Link href={action.href}>
              <Button variant="secondary">{action.label}</Button>
            </Link>
          ) : (
            <Button variant="secondary" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
