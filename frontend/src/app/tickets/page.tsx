"use client";

import { formatCurrencyLocale, formatDateLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import SportBadge from "@/components/features/SportBadge";
import Icon from "@/components/ui/Icon";
import Pagination from "@/components/ui/Pagination";
import { TicketSkeleton } from "@/components/ui/Skeleton";
import { type Ticket } from "@/lib/mock-data";
import { useTickets, useTicketsPage } from "@/lib/tickets-api";
import { SPORTS, getSportKey, FALLBACK_SPORT_META } from "@/lib/sports";

const HISTORY_PAGE_SIZE = 10;

function effectiveStatus(ticket: Ticket): string {
  if (
    ticket.status === "VALID" &&
    ticket.event?.startsAt &&
    new Date(ticket.event.startsAt) < new Date()
  ) {
    return "EXPIRED";
  }
  return ticket.status;
}

function TicketsPaidToast() {
  const { locale, m } = useTranslations();
  const searchParams = useSearchParams();
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (searchParams.get("paid") !== "1" || handled.current) return;
    handled.current = true;
    toast.success(m.tickets.purchaseConfirmed);
    router.replace("/tickets", { scroll: false });
  }, [searchParams, router, m]);

  return null;
}

export default function TicketsPage() {
  const { locale, m } = useTranslations();
  const { data: tickets = [], isLoading } = useTickets();
  const upcoming = tickets.filter((t) => effectiveStatus(t) === "VALID");

  const [pastPage, setPastPage] = useState(1);
  const { data: pastData, isLoading: pastLoading } = useTicketsPage(
    "past",
    pastPage,
    HISTORY_PAGE_SIZE,
  );
  const past = pastData?.tickets ?? [];
  const pastTotal = pastData?.total ?? 0;

  return (
    <MainLayout>
      <Suspense fallback={null}>
        <TicketsPaidToast />
      </Suspense>
      <div className="tickets-page">
        <div className="t-eyebrow">{m.tickets.yourAccount}</div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            margin: "10px 0 40px",
            letterSpacing: "0.02em",
            fontWeight: 500,
            lineHeight: 0.95,
          }}
        >
          {m.tickets.myTickets}
        </h1>

        <div style={{ display: "grid", gap: 36 }}>
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 16 }}>
              {m.tickets.upcomingEvents}
            </div>
            {isLoading ? (
              <div style={{ display: "grid", gap: 14 }}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <TicketSkeleton key={i} />
                ))}
              </div>
            ) : upcoming.length === 0 ? (
              <div
                style={{
                  padding: 40,
                  textAlign: "center",
                  background: "var(--bg-1)",
                  borderRadius: 14,
                  border: "1px dashed var(--line)",
                  color: "var(--fg-2)",
                }}
              >
                {m.tickets.noValidTickets}
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14 }}>
                {upcoming.map((t) => (
                  <TicketRow key={t.id} ticket={t} featured />
                ))}
              </div>
            )}
          </div>

          {pastTotal > 0 && (
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 16 }}>
                {m.tickets.history}
              </div>
              {pastLoading ? (
                <div style={{ display: "grid", gap: 14 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <TicketSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 14 }}>
                  {past.map((t) => (
                    <TicketRow key={t.id} ticket={t} />
                  ))}
                </div>
              )}
              <Pagination
                page={pastPage}
                total={pastTotal}
                limit={HISTORY_PAGE_SIZE}
                onPageChange={(p) => {
                  setPastPage(p);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}

          {!isLoading && !pastLoading && tickets.length === 0 && pastTotal === 0 && (
            <div
              style={{
                padding: 64,
                textAlign: "center",
                background: "var(--bg-1)",
                borderRadius: 14,
                border: "1px dashed var(--line)",
                color: "var(--fg-2)",
              }}
            >
              <Icon.ticket
                size={40}
                style={{
                  margin: "0 auto 16px",
                  color: "var(--fg-3)",
                  display: "block",
                }}
              />
              {m.tickets.noTicketsYet}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

function TicketRow({ ticket, featured }: { ticket: Ticket; featured?: boolean }) {
  const { locale, m } = useTranslations();
  const ev = ticket.event;
  const seat = ticket.seat;
  const sportKey = getSportKey(ev?.sport) ?? "futebol";
  const meta = SPORTS[sportKey] ?? FALLBACK_SPORT_META;
  const SportIcon = Icon[meta.icon];
  const effStatus = effectiveStatus(ticket);
  const isValid = effStatus === "VALID";

  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className={`ticket-row${featured ? " is-featured" : ""}`}
    >
      <div
        className="ticket-row-media"
        style={{
          background: `linear-gradient(135deg, ${meta.soft}, var(--bg-1))`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}24 0 2px, transparent 2px 14px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: meta.color,
            opacity: 0.28,
          }}
        >
          <SportIcon size={80} stroke={1.3} />
        </div>
        {ev?.league && (
          <div style={{ position: "absolute", bottom: 8, left: 8 }}>
            <span className="badge badge-magenta-soft">{ev.league}</span>
          </div>
        )}
      </div>
      <div className="ticket-row-content">
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            marginBottom: 10,
            flexWrap: "wrap",
          }}
        >
          {isValid && (
            <span className="badge badge-success">
              <Icon.check size={11} /> {m.tickets.statusValid}
            </span>
          )}
          {effStatus === "USED" && <span className="badge">{m.ui.utilizado}</span>}
          {effStatus === "EXPIRED" && <span className="badge">{m.ui.expirado}</span>}
          {effStatus === "CANCELLED" && <span className="badge badge-danger">{m.ui.cancelado}</span>}
          {ev?.sport && <SportBadge sport={ev.sport} />}
        </div>
        <div className="ticket-row-title">
          {ev ? (
            <>
              {ev.format === "SINGLE" ? ev.title : (<>{ev.homeTeam}{" "}
              <span style={{ color: "var(--fg-2)", fontSize: 14 }}>vs</span>{" "}
              {ev.awayTeam}</>)}
            </>
          ) : (
            <span style={{ color: "var(--fg-2)" }}>{m.discovery.kindEvent}</span>
          )}
        </div>
        {ev && (
          <div className="ticket-row-meta">
            {formatDateLocale(ev.startsAt, locale)} · {ev.venueName}, {ev.venueCity}
          </div>
        )}
        {seat && (
          <div className="ticket-row-seats">
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                {m.tickets.section}
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.section}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                {m.tickets.row}
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.row}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                {m.tickets.seat}
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.number}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                {m.tickets.value}
              </div>
              <div
                style={{
                  marginTop: 2,
                  fontWeight: 600,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {formatCurrencyLocale(seat.priceCents, locale)}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="ticket-row-qr">
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 8,
            background: isValid ? "#fff" : "var(--bg-3)",
            opacity: isValid ? 1 : 0.4,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <Icon.qr size={40} stroke={1.4} aria-hidden="true" />
        </div>
        <div className="ticket-row-qr-text">
          <div
            style={{
              fontSize: 9,
              color: "var(--fg-2)",
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {isValid ? m.ui.abraParaAcessarOQr : m.tickets.qrUnavailable}
          </div>
          <div
            style={{
              fontSize: 11,
              color: "var(--brand-magenta)",
              marginTop: 2,
              fontWeight: 600,
            }}
          >
            {m.ui.verDetalhe}
          </div>
        </div>
      </div>
    </Link>
  );
}
