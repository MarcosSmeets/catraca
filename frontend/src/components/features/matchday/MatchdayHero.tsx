"use client";

import Link from "next/link";
import { MatchCountdown } from "./MatchCountdown";
import { Icon } from "@/components/ui/Icon";
import { useTickets } from "@/lib/tickets-api";

function hoursUntil(iso: string) {
  return (new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60);
}

export function MatchdayHero() {
  const { data: tickets = [] } = useTickets();

  const upcoming = tickets
    .filter(
      (t) =>
        t.status === "VALID" &&
        t.event?.startsAt &&
        t.event.venueName &&
        t.event.venueCity,
    )
    .map((t) => ({ ...t, hoursAway: hoursUntil(t.event!.startsAt) }))
    .filter((t) => t.hoursAway >= -3 && t.hoursAway <= 24)
    .sort((a, b) => a.hoursAway - b.hoursAway);

  const next = upcoming[0];
  if (!next || !next.event) return null;

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${next.event.venueName} ${next.event.venueCity}`,
  )}`;

  return (
    <section
      style={{
        maxWidth: 1240,
        margin: "0 auto 24px",
        padding: "36px 32px",
        background: "linear-gradient(135deg, var(--brand-magenta-soft) 0%, var(--bg-1) 60%)",
        border: "1px solid var(--brand-magenta-border)",
        borderRadius: "var(--r-5)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 32,
          alignItems: "center",
        }}
      >
        <div>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            Dia do jogo
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(32px, 4vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "6px 0 14px",
              lineHeight: 0.95,
            }}
          >
            {next.event.homeTeam} × {next.event.awayTeam}
          </h2>
          <div style={{ color: "var(--fg-1)", fontSize: 14, marginBottom: 18 }}>
            {next.event.venueName}, {next.event.venueCity}
            {next.seat?.section ? ` · Setor ${next.seat.section}` : ""}
          </div>
          <MatchCountdown to={next.event.startsAt} />
        </div>

        <div style={{ display: "grid", gap: 8, alignContent: "center" }}>
          <Link
            href={`/tickets/${next.id}`}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center" }}
          >
            <Icon.qr size={16} /> Ver ingresso
          </Link>
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener"
            className="btn btn-secondary"
            style={{ width: "100%", justifyContent: "center" }}
          >
            <Icon.map size={14} /> Rota até a arena
          </a>
        </div>
      </div>
    </section>
  );
}
