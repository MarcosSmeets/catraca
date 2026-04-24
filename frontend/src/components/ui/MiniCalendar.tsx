"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

const MONTHS_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const DAY_INITIALS = ["d", "s", "t", "q", "q", "s", "s"];

function parseLocalDate(str: string): Date | null {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(str: string): string {
  if (!str) return "—";
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

interface MiniCalendarProps {
  dateFrom: string;
  dateTo: string;
  onChangeFrom: (d: string) => void;
  onChangeTo: (d: string) => void;
}

export default function MiniCalendar({
  dateFrom,
  dateTo,
  onChangeFrom,
  onChangeTo,
}: MiniCalendarProps) {
  const fromDate = parseLocalDate(dateFrom);
  const toDate = parseLocalDate(dateTo);
  const initial = fromDate ?? new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [picking, setPicking] = useState<"from" | "to">("from");

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleClick(day: Date) {
    const str = formatLocalDate(day);
    if (picking === "from") {
      onChangeFrom(str);
      if (toDate && day > toDate) onChangeTo(str);
      setPicking("to");
    } else {
      if (fromDate && day < fromDate) {
        onChangeFrom(str);
        onChangeTo(dateFrom);
      } else {
        onChangeTo(str);
      }
      setPicking("from");
    }
  }

  const firstDay = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      {/* De / Até cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <button
          type="button"
          onClick={() => setPicking("from")}
          style={{
            background: "var(--bg-1)",
            border: `1px solid ${picking === "from" ? "var(--brand-magenta-border)" : "var(--line)"}`,
            borderRadius: 10,
            padding: "10px 12px",
            boxShadow: picking === "from" ? "0 0 0 3px var(--brand-magenta-soft)" : "none",
            textAlign: "left",
            cursor: "pointer",
            color: "var(--fg-0)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              color: "var(--fg-2)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            De
          </div>
          <div
            className="t-mono"
            style={{ fontSize: 13, marginTop: 2 }}
          >
            {formatDisplayDate(dateFrom)}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setPicking("to")}
          style={{
            background: "var(--bg-1)",
            border: `1px solid ${picking === "to" ? "var(--brand-magenta-border)" : "var(--line)"}`,
            borderRadius: 10,
            padding: "10px 12px",
            boxShadow: picking === "to" ? "0 0 0 3px var(--brand-magenta-soft)" : "none",
            textAlign: "left",
            cursor: "pointer",
            color: "var(--fg-0)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              color: "var(--fg-2)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Até
          </div>
          <div
            className="t-mono"
            style={{ fontSize: 13, marginTop: 2 }}
          >
            {formatDisplayDate(dateTo)}
          </div>
        </button>
      </div>

      {/* Calendar */}
      <div
        style={{
          marginTop: 14,
          background: "var(--bg-1)",
          border: "1px solid var(--line)",
          borderRadius: 12,
          padding: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: "0 8px", height: 28 }}
            onClick={prevMonth}
            aria-label="Mês anterior"
          >
            <Icon.chevron size={14} style={{ transform: "rotate(180deg)" }} />
          </button>
          <div
            className="t-mono"
            style={{
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            {MONTHS_PT[viewMonth]} {viewYear}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: "0 8px", height: 28 }}
            onClick={nextMonth}
            aria-label="Próximo mês"
          >
            <Icon.chevron size={14} />
          </button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 2,
            textAlign: "center",
          }}
        >
          {DAY_INITIALS.map((d, i) => (
            <div
              key={i}
              style={{
                fontSize: 10,
                color: "var(--fg-3)",
                padding: "4px 0",
                fontFamily: "var(--font-mono)",
              }}
            >
              {d}
            </div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={`e-${i}`} />;
            const isFrom = fromDate ? isSameDay(day, fromDate) : false;
            const isTo = toDate ? isSameDay(day, toDate) : false;
            const inRange =
              fromDate &&
              toDate &&
              day > fromDate &&
              day < toDate;
            const selected = isFrom || isTo;
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => handleClick(day)}
                style={{
                  height: 26,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: selected
                    ? "#fff"
                    : inRange
                      ? "var(--fg-0)"
                      : "var(--fg-1)",
                  background: selected
                    ? "var(--brand-magenta)"
                    : inRange
                      ? "var(--brand-magenta-soft)"
                      : "transparent",
                  borderRadius: selected ? "50%" : inRange ? 4 : "50%",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
        <div
          style={{
            fontSize: 10,
            color: "var(--fg-3)",
            textAlign: "center",
            marginTop: 10,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.06em",
          }}
        >
          {picking === "from"
            ? "Clique para escolher a data inicial"
            : "Clique para escolher a data final"}
        </div>
      </div>
    </div>
  );
}
