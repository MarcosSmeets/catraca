"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useMemo, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { useTickets } from "@/lib/tickets-api";

const DAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
// Month names from Intl so the header reads in the visitor's language.
function monthName(date: Date, locale: string): string {
  const name = new Intl.DateTimeFormat(locale, { month: "long" }).format(date);
  return name.charAt(0).toUpperCase() + name.slice(1);
}


export default function CalendarioPage() {
  const { locale, m } = useTranslations();
  const { data: tickets = [] } = useTickets();
  const [cursor, setCursor] = useState(() => new Date());

  const { cells, monthStart } = useMemo(() => {
    const firstOfMonth = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const daysInMonth = new Date(
      cursor.getFullYear(),
      cursor.getMonth() + 1,
      0,
    ).getDate();
    const startOffset = firstOfMonth.getDay();
    const entries: Array<{ day: number | null; events: typeof tickets }> = [];
    for (let i = 0; i < startOffset; i++) entries.push({ day: null, events: [] });
    for (let d = 1; d <= daysInMonth; d++) {
      const events = tickets.filter((t) => {
        if (!t.event?.startsAt) return false;
        const start = new Date(t.event.startsAt);
        return (
          start.getFullYear() === cursor.getFullYear() &&
          start.getMonth() === cursor.getMonth() &&
          start.getDate() === d
        );
      });
      entries.push({ day: d, events });
    }
    return { cells: entries, monthStart: firstOfMonth };
  }, [cursor, tickets]);

  return (
    <MainLayout>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px 96px" }}>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 56px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "0 0 8px",
            lineHeight: 0.95,
          }}
        >
          {m.discovery.calendarTitle}
        </h1>
        <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32 }}>
          {m.discovery.calendarIntro}
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <button
            className="btn btn-ghost"
            onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
          >
            <Icon.chevron size={14} style={{ transform: "rotate(180deg)" }} />
          </button>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 24,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: 0,
            }}
          >
            {monthName(monthStart, locale)} {monthStart.getFullYear()}
          </h2>
          <button
            className="btn btn-ghost"
            onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
          >
            <Icon.chevron size={14} />
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 2,
            background: "var(--line)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {DAYS.map((d, i) => (
            <div
              key={i}
              style={{
                padding: "10px 12px",
                background: "var(--bg-2)",
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--fg-2)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                textAlign: "center",
              }}
            >
              {d}
            </div>
          ))}
          {cells.map((cell, i) => (
            <div
              key={i}
              style={{
                minHeight: 92,
                padding: "8px 10px",
                background: cell.day ? "var(--bg-1)" : "var(--bg-0)",
                display: "grid",
                alignContent: "start",
                gap: 4,
              }}
            >
              {cell.day && (
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "var(--fg-2)",
                  }}
                >
                  {cell.day}
                </div>
              )}
              {cell.events.slice(0, 2).map((ev) => (
                <Link
                  key={ev.id}
                  href={`/tickets/${ev.id}`}
                  style={{
                    padding: "3px 6px",
                    background: "var(--brand-magenta-soft)",
                    borderLeft: "2px solid var(--brand-magenta)",
                    borderRadius: 4,
                    fontSize: 10,
                    color: "var(--fg-0)",
                    textDecoration: "none",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontWeight: 600,
                  }}
                >
                  {ev.event?.homeTeam?.split(" ")[0] ?? "—"} × {ev.event?.awayTeam?.split(" ")[0] ?? "—"}
                </Link>
              ))}
              {cell.events.length > 2 && (
                <span style={{ fontSize: 10, color: "var(--fg-2)" }}>
                  +{cell.events.length - 2}
                </span>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, fontSize: 12, color: "var(--fg-2)" }}>
          Dica: exporte um feed .ics em{" "}
          <Link href="/profile/indicacoes" style={{ color: "var(--brand-magenta)" }}>
            {m.discovery.icsTipLink}
          </Link>{" "}
          para sincronizar com Google Calendar ou Apple Calendar.
        </div>
      </div>
    </MainLayout>
  );
}
