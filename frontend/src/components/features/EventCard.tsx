"use client";

import { formatCurrencyLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import SportBadge from "@/components/features/SportBadge";
import { type Event } from "@/lib/mock-data";
import { eventHeadline, isSingleEvent } from "@/lib/event-format";
import { SPORTS, getSportKey } from "@/lib/sports";

function fmtShortDate(iso: string, locale: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", timeZone: timeZone ?? "America/Sao_Paulo" })
    .format(new Date(iso)).toUpperCase();
}

function fmtTime(iso: string, locale: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: timeZone ?? "America/Sao_Paulo" })
    .format(new Date(iso));
}

interface EventCardProps {
  event: Event;
  orgSlug: string;
  compact?: boolean;
}

export default function EventCard({ event, orgSlug, compact = false }: EventCardProps) {
  const { locale, m } = useTranslations();
  const sportKey = getSportKey(event.sport) ?? "futebol";
  const meta = SPORTS[sportKey] ?? SPORTS.futebol;
  const SportIcon = Icon[meta.icon];
  const isDemo = event.vibeChips?.includes("DEMO") ?? false;
  const isSoldOut = event.status === "SOLD_OUT";
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(event.imageUrl) && !imgError;

  return (
    <Link
      href={`/e/${orgSlug}/events/${event.id}`}
      className="group block"
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <div
        style={{
          position: "relative",
          background: "var(--bg-2)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-4)",
          overflow: "hidden",
          transition: "transform .2s var(--ease), border-color .2s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-2px)";
          e.currentTarget.style.borderColor = "var(--line-strong)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "";
          e.currentTarget.style.borderColor = "var(--line)";
        }}
      >
        <div
          style={{
            position: "relative",
            aspectRatio: compact ? "16/9" : "4/3",
            overflow: "hidden",
            background: `linear-gradient(135deg, ${meta.soft} 0%, var(--bg-1) 100%)`,
          }}
        >
          {hasImage ? (
            <Image
              src={event.imageUrl}
              alt={eventHeadline(event)}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 320px"
              onError={() => setImgError(true)}
            />
          ) : (
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}18 0 2px, transparent 2px 14px)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  color: meta.color,
                  opacity: 0.22,
                }}
              >
                <SportIcon size={120} stroke={1.2} />
              </div>
            </>
          )}
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12,
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            {isSoldOut && <span className="badge badge-danger">{m.discovery.soldOut}</span>}
            {event.vibeChips?.map((chip) =>
              chip === "DEMO" ? (
                <span
                  key={chip}
                  style={{
                    background: "oklch(0.95 0.18 95)",
                    color: "oklch(0.25 0.1 60)",
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    padding: "4px 8px",
                    borderRadius: 4,
                    fontWeight: 700,
                    border: "1px dashed oklch(0.55 0.15 60)",
                  }}
                  title={m.discovery.demoTicket}
                >
                  ★ DEMO
                </span>
              ) : (
                <span key={chip} className="badge badge-magenta-soft">
                  {chip}
                </span>
              )
            )}
          </div>
          <div
            style={{
              position: "absolute",
              right: 12,
              bottom: 12,
              background: "oklch(0 0 0 / 0.6)",
              backdropFilter: "blur(6px)",
              padding: "6px 10px",
              borderRadius: 8,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--fg-0)",
              letterSpacing: "0.04em",
            }}
          >
            {fmtShortDate(event.startsAt, locale, event.timeZone)} · {fmtTime(event.startsAt, locale, event.timeZone)}
          </div>
        </div>

        <div style={{ padding: "14px 16px 16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--fg-2)",
            }}
          >
            <SportBadge sport={event.sport} />
            <span style={{ color: "var(--fg-3)" }}>·</span>
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {event.league} · {event.venue.city}
            </span>
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              margin: "8px 0 6px",
              lineHeight: 1.05,
            }}
          >
            {isSingleEvent(event) ? (
              event.title
            ) : (
              <>
                {event.homeTeam} <span style={{ color: "var(--fg-2)", fontSize: 15 }}>vs</span>{" "}
                {event.awayTeam}
              </>
            )}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--fg-1)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Icon.pin size={13} stroke={1.6} /> {event.venue.name}
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--line)",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              letterSpacing: "0.02em",
            }}
          >
            <span
              style={{
                fontSize: 10,
                color: "var(--fg-2)",
                fontFamily: "var(--font-sans)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginRight: 6,
              }}
            >
              a partir de
            </span>
            {formatCurrencyLocale(event.minPriceCents, locale, event.currency)}
          </div>
          {isSoldOut ? (
            <div
              style={{
                color: "var(--fg-2)",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {m.discovery.resaleLink}
            </div>
          ) : (
            <div
              style={{
                color: "var(--brand-magenta)",
                fontSize: 13,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              Ver <Icon.chevron size={14} />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
