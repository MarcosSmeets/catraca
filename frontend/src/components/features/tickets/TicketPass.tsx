"use client";

import LogoMark from "@/components/brand/LogoMark";
import type { Ticket } from "@/lib/mock-data";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { SPORTS, getSportKey, FALLBACK_SPORT_META } from "@/lib/sports";
import { sportLabelLocale, type Locale } from "@/lib/i18n";
import { LiveTicketQr } from "./LiveTicketQr";

function formatTicketWhen(iso: string, locale: Locale): string {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(d);
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(d);
  return `${date}, ${time}`;
}

type TicketFaceProps = {
  ticket: Ticket;
  showQr: boolean;
};

export function TicketFace({ ticket, showQr }: TicketFaceProps) {
  const { locale, m } = useTranslations();
  const en = locale === "en";
  const ev = ticket.event;
  const seat = ticket.seat;
  const sportKey = getSportKey(ev?.sport) ?? "futebol";
  const meta = SPORTS[sportKey] ?? FALLBACK_SPORT_META;

  const isSingle = ev?.format === "SINGLE";
  const home = ev?.homeTeam ?? (en ? "Team" : "Time");
  const away = ev?.awayTeam ?? (en ? "Team" : "Time");
  const when = ev?.startsAt ? formatTicketWhen(ev.startsAt, locale) : "—";
  const venue = ev?.venueName ?? "—";
  const code = `CTR·${(ev?.id ?? "").slice(0, 6).toUpperCase()}·${ticket.id.slice(0, 6).toUpperCase()}`;

  return (
    <div style={{ position: "relative", margin: "0 auto", maxWidth: 440 }}>
      <div
        style={{
          background: "oklch(0.97 0.004 300)",
          color: "oklch(0.16 0.006 300)",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow:
            "0 20px 60px oklch(0 0 0 / 0.5), 0 4px 12px oklch(0 0 0 / 0.4)",
          fontFamily: "var(--font-sans)",
        }}
      >
        {/* Sport-colored header */}
        <div
          style={{
            background: meta.color,
            color: "oklch(0.15 0 0)",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "oklch(0.15 0 0)",
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            {m.tickets.ticket} · {sportLabelLocale(sportKey, locale)}
          </span>
        </div>

        <div style={{ padding: "28px 24px 0", textAlign: "center" }}>
          {/* Brand */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <LogoMark
              size={20}
              color="oklch(0.15 0 0)"
              accent="oklch(0.58 0.22 5)"
            />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 14,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Catraca
            </span>
          </div>

          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              lineHeight: 1,
              marginTop: 14,
            }}
          >
            {isSingle ? ev?.title : home}
          </div>
          {/* A race entry has no opponent — the "vs" line and the second name
              only belong on a match. */}
          {!isSingle && (
            <>
              <div
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                  color: "oklch(0.45 0 0)",
                  marginTop: 4,
                }}
              >
                vs
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 28,
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                  lineHeight: 1,
                  marginTop: 4,
                }}
              >
                {away}
              </div>
            </>
          )}

          <div
            style={{
              margin: "20px 0 18px",
              fontSize: 13,
              color: "oklch(0.35 0 0)",
            }}
          >
            {when}
            <br />
            <span style={{ fontWeight: 600, color: "oklch(0.16 0 0)" }}>{venue}</span>
          </div>

          {/* Perforated divider */}
          <div
            style={{
              height: 16,
              background:
                "repeating-linear-gradient(90deg, oklch(0.8 0 0) 0 6px, transparent 6px 12px)",
              margin: "0 -24px 22px",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: -10,
                top: -4,
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "var(--bg-0)",
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -10,
                top: -4,
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "var(--bg-0)",
              }}
            />
          </div>

          {/* QR */}
          {showQr && ticket.qrCode ? (
            <div
              style={{
                display: "inline-block",
                padding: 12,
                background: "white",
                borderRadius: 8,
                border: "1px solid oklch(0.9 0 0)",
              }}
            >
              <LiveTicketQr ticketId={ticket.id} fallbackValue={ticket.qrCode} size={200} />
            </div>
          ) : (
            <div
              style={{
                padding: "32px 12px",
                fontSize: 13,
                color: "oklch(0.45 0 0)",
              }}
            >
              {en ? "QR unavailable for this status." : m.tickets.qrUnavailableForStatus}
            </div>
          )}

          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "oklch(0.5 0 0)",
              marginTop: 14,
              letterSpacing: "0.14em",
            }}
          >
            {code}
          </div>

          {/* Seat grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 6,
              margin: "20px -4px 0",
              padding: "16px 0 24px",
              borderTop: "1px dashed oklch(0.85 0 0)",
            }}
          >
            <SeatField label={en ? "Section" : m.tickets.section} value={seat?.section ?? "—"} />
            <SeatField label={en ? "Row" : m.tickets.row} value={seat?.row ?? "—"} />
            <SeatField label={en ? "Seat" : m.tickets.seat} value={seat?.number ?? "—"} />
          </div>
        </div>
      </div>
    </div>
  );
}

function SeatField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 9,
          color: "oklch(0.45 0 0)",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          fontWeight: 700,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 17,
          marginTop: 2,
        }}
      >
        {value}
      </div>
    </div>
  );
}
