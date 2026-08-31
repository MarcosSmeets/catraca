"use client";

import { t } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { MatchCountdown } from "./MatchCountdown";
import { Icon } from "@/components/ui/Icon";
import { eventHeadline } from "@/lib/event-format";
import { useTickets } from "@/lib/tickets-api";

function hoursUntil(iso: string) {
  return (new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60);
}

export function MatchdayHero() {
  const { m } = useTranslations();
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
      className="home-section-tight"
      style={{
        background: "linear-gradient(135deg, var(--brand-magenta-soft) 0%, var(--bg-1) 60%)",
        border: "1px solid var(--brand-magenta-border)",
        borderRadius: "var(--r-5)",
      }}
    >
      <div className="home-matchday-grid">
        <div>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
            {m.event.matchdayTitle}
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(24px, 5vw, 52px)",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              fontWeight: 500,
              margin: "6px 0 12px",
              lineHeight: 0.95,
            }}
          >
            {eventHeadline(next.event, "×")}
          </h2>
          <div style={{ color: "var(--fg-1)", fontSize: 14, marginBottom: 18 }}>
            {next.event.venueName}, {next.event.venueCity}
            {next.seat?.section ? ` ${t(m.event.matchdaySection, { section: next.seat.section })}` : ""}
          </div>
          <MatchCountdown to={next.event.startsAt} />
        </div>

        <div className="home-matchday-actions">
          <Link
            href={`/tickets/${next.id}`}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center" }}
          >
            <Icon.qr size={16} /> {m.event.viewTicket}
          </Link>
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener"
            className="btn btn-secondary"
            style={{ width: "100%", justifyContent: "center" }}
          >
            <Icon.map size={14} /> {m.event.routeToVenue}
          </a>
        </div>
      </div>
    </section>
  );
}
