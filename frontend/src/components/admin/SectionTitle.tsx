import type { ReactNode } from "react";

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="admin-section-title">
      <h2>{children}</h2>
      <div className="admin-section-title__rule" />
    </div>
  );
}
