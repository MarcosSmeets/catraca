"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Icon from "./Icon";

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, total, limit, onPageChange }: PaginationProps) {
  const { m } = useTranslations();
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("ellipsis");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
  }

  const cellStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: "var(--r-2)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "var(--font-sans)",
    fontSize: "var(--t-sm)",
    fontWeight: 600,
    border: "1px solid var(--line)",
    color: "var(--fg-1)",
    background: "transparent",
    transition: "border-color var(--dur-2) var(--ease), color var(--dur-2) var(--ease), background var(--dur-2) var(--ease)",
  };

  return (
    <nav className="flex items-center justify-center gap-1" style={{ marginTop: 32 }} aria-label={m.common.pagination}>
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        style={{ ...cellStyle, cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.35 : 1 }}
        aria-label={m.common.previousPage}
      >
        <Icon.chevronLeft size={14} />
      </button>

      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span
            key={`ellipsis-${i}`}
            style={{ ...cellStyle, border: 0, color: "var(--fg-3)" }}
          >
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p as number)}
            aria-current={p === page ? "page" : undefined}
            style={
              p === page
                ? {
                    ...cellStyle,
                    background: "var(--brand-magenta)",
                    color: "white",
                    borderColor: "transparent",
                    cursor: "pointer",
                  }
                : { ...cellStyle, cursor: "pointer" }
            }
          >
            {p}
          </button>
        ),
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        style={{
          ...cellStyle,
          cursor: page === totalPages ? "not-allowed" : "pointer",
          opacity: page === totalPages ? 0.35 : 1,
        }}
        aria-label={m.common.nextPage}
      >
        <Icon.chevron size={14} />
      </button>
    </nav>
  );
}
