"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import StadiumMap from "@/components/features/StadiumMap";
import GeneralAdmissionPicker from "@/components/features/GeneralAdmissionPicker";
import { eventHeadline, isGeneralAdmission, isSingleEvent } from "@/lib/event-format";
import Icon from "@/components/ui/Icon";
import SportBadge from "@/components/features/SportBadge";
import { SeatMapSkeleton } from "@/components/ui/Skeleton";
import { Seat } from "@/lib/mock-data";
import { useEvent, useEventSeats } from "@/lib/events-api";
import { useResaleListingsByEvent } from "@/lib/resale-api";
import { useSeatAvailability } from "@/hooks/useSeatAvailability";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { apiFetch } from "@/lib/api";
import { SPORTS, getSportKey, FALLBACK_SPORT_META } from "@/lib/sports";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, formatDateLocale, formatNumberLocale, plural, sportLabelLocale, t } from "@/lib/i18n";
import { toast } from "sonner";

export default function EventPageClient({
  id,
  orgSlug,
}: {
  id: string;
  orgSlug: string;
}) {
  const { data: event, isLoading: eventLoading } = useEvent(orgSlug, id);
  const { data: seats = [], isLoading: seatsLoading } = useEventSeats(orgSlug, id);
  useSeatAvailability(orgSlug, id);

  if (eventLoading) {
    return (
      <MainLayout>
        <div style={{ height: 360, background: "var(--bg-2)" }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "48px 32px" }}>
          <SeatMapSkeleton />
        </div>
      </MainLayout>
    );
  }
  if (!event) return null;

  return (
    <EventPageInner
      orgSlug={orgSlug}
      event={event}
      seats={seats}
      seatsLoading={seatsLoading}
    />
  );
}

function EventPageInner({
  orgSlug,
  event,
  seats,
  seatsLoading,
}: {
  orgSlug: string;
  event: NonNullable<ReturnType<typeof useEvent>["data"]>;
  seats: Seat[];
  seatsLoading: boolean;
}) {
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [showDescription, setShowDescription] = useState(false);

  const router = useRouter();
  const addSeats = useCartStore((s) => s.addSeats);
  const setReservation = useCartStore((s) => s.setReservation);
  const accessToken = useAuthStore((s) => s.accessToken);

  const { locale, m } = useTranslations();
  const sportKey = getSportKey(event.sport) ?? "futebol";
  const meta = SPORTS[sportKey] ?? FALLBACK_SPORT_META;
  const SportIcon = Icon[meta.icon];

  const { data: resaleRows = [], isLoading: resaleLoading } = useResaleListingsByEvent(
    orgSlug,
    event.id,
  );

  // A road race or a meet has no opponent, and sells entries by category
  // instead of by seat. The two are independent: a standing-room match is
  // general admission but still a match.
  const isSingle = isSingleEvent(event);
  const isGeneral = isGeneralAdmission(event);

  const isSoldOut = event.status === "SOLD_OUT";
  const subtotalCents = selectedSeats.reduce((sum, s) => sum + s.priceCents, 0);
  const feeCents = Math.round(subtotalCents * (event.serviceFeePercent / 100));
  const totalCents = subtotalCents + feeCents;

  async function handleAddToCart() {
    if (selectedSeats.length === 0) return;
    addSeats(selectedSeats, event, orgSlug);
    try {
      const res = await apiFetch<{
        reservations: { id: string; expiresAt: string }[];
        expiresAt: string;
      }>("/reservations", {
        method: "POST",
        accessToken,
        body: JSON.stringify({
          orgSlug,
          eventId: event.id,
          seatIds: selectedSeats.map((s) => s.id),
        }),
      });
      setReservation(
        res.reservations.map((r) => r.id),
        res.expiresAt,
      );
    } catch {
      toast.error(m.event.reserveFailed);
    }
    toast.success(plural(m.event.seatsAddedToCart, selectedSeats.length));
    router.push("/cart");
  }

  function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: event.title,
        text: `${eventHeadline(event)} — ${event.venue.name}`,
        url: window.location.href,
      });
    } else if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(m.event.linkCopied);
    }
  }

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    await new Promise((r) => setTimeout(r, 400));
    setWaitlistSubmitted(true);
    toast.success(m.event.waitlistToast);
  }

  return (
    <MainLayout>
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          minHeight: 360,
          background: `linear-gradient(180deg, ${meta.soft} 0%, var(--bg-0) 100%)`,
          borderBottom: "1px solid var(--line)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}14 0 2px, transparent 2px 18px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -60,
            top: 40,
            color: meta.color,
            opacity: 0.18,
            pointerEvents: "none",
          }}
        >
          <SportIcon size={380} stroke={1} />
        </div>
        <div
          style={{
            position: "relative",
            maxWidth: 1280,
            margin: "0 auto",
            padding: "32px 32px 48px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "var(--fg-2)",
              fontSize: 12,
              marginBottom: 24,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.06em",
            }}
          >
            <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>
              {m.event.breadcrumbHome}
            </Link>
            <Icon.chevron size={12} />
            <Link
              href={`/search?org=${orgSlug}`}
              style={{ color: "inherit", textDecoration: "none" }}
            >
              {m.ui.explorar}
            </Link>
            <Icon.chevron size={12} />
            <span style={{ color: "var(--fg-1)" }}>{event.title}</span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            <SportBadge sport={event.sport} />
            {isSoldOut && <span className="badge badge-danger">{m.event.soldOut}</span>}
            <span className="badge">{event.league}</span>
            {event.vibeChips?.map((chip) =>
              chip === "DEMO" ? (
                <span
                  key={chip}
                  style={{
                    background: "oklch(0.95 0.18 95)",
                    color: "oklch(0.25 0.1 60)",
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    padding: "4px 10px",
                    borderRadius: 4,
                    fontWeight: 700,
                    border: "1px dashed oklch(0.55 0.15 60)",
                  }}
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
          {event.vibeChips?.includes("DEMO") && (
            <div
              style={{
                marginBottom: 16,
                padding: "12px 16px",
                background: "oklch(0.97 0.06 95)",
                border: "1px dashed oklch(0.55 0.15 60)",
                borderRadius: 8,
                color: "oklch(0.3 0.1 60)",
                fontFamily: "var(--font-sans)",
                fontSize: 13,
                lineHeight: 1.4,
              }}
            >
              <strong>{m.event.demoModeStrong}</strong> {m.event.demoModeBefore}{" "}
              <strong>{formatCurrencyLocale(0, locale)}</strong> {m.event.demoModeAfter}
            </div>
          )}

          {/* A match leads with its two sides; a road race or a meet has none,
              so its own title carries the headline instead of a fake opponent. */}
          <h1
            style={{
              fontFamily: "var(--font-display)",
              // A title runs longer than a club name, so it starts smaller.
              fontSize: isSingle ? "clamp(36px, 6vw, 64px)" : "clamp(48px, 8vw, 80px)",
              textTransform: "uppercase",
              margin: 0,
              letterSpacing: "0.01em",
              fontWeight: 500,
              lineHeight: 0.95,
              maxWidth: isSingle ? "18ch" : undefined,
            }}
          >
            {isSingle ? event.title : event.homeTeam}
          </h1>
          {!isSingle && (
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(28px, 5vw, 48px)",
                color: "var(--fg-2)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontWeight: 400,
                lineHeight: 1.1,
                marginTop: 4,
              }}
            >
              vs {event.awayTeam}
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              marginTop: 24,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--fg-1)",
                fontSize: 15,
              }}
            >
              <Icon.calendar size={16} stroke={1.6} /> {formatDateLocale(event.startsAt, locale, event.timeZone)}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--fg-1)",
                fontSize: 15,
              }}
            >
              <Icon.pin size={16} stroke={1.6} /> {event.venue.name} · {event.venue.city},{" "}
              {event.venue.state}
            </div>
            <button
              className="btn btn-ghost btn-sm"
              style={{ color: "var(--fg-1)" }}
              onClick={handleShare}
            >
              <Icon.share size={15} /> {m.ui.compartilhar}
            </button>
          </div>
        </div>
      </section>

      {/* ── CONTENT ────────────────────────────────────────────────────── */}
      <section
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "48px 32px 80px",
          display: "grid",
          gridTemplateColumns: "1fr minmax(280px, 360px)",
          gap: 32,
        }}
        className="event-detail-grid"
      >
        <div style={{ display: "grid", gap: 24, minWidth: 0 }}>
          {/* Venue card */}
          <div className="card" style={{ overflow: "hidden" }}>
            <div
              style={{
                position: "relative",
                aspectRatio: "21/6",
                background: `linear-gradient(135deg, ${meta.soft}, var(--bg-1))`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}14 0 2px, transparent 2px 14px)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  color: meta.color,
                  opacity: 0.2,
                }}
              >
                <Icon.pin size={120} stroke={1.2} />
              </div>
              <div style={{ position: "absolute", left: 20, bottom: 20 }}>
                <div className="t-eyebrow" style={{ color: "oklch(1 0 0 / 0.7)" }}>
                  Arena
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 36,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    marginTop: 4,
                  }}
                >
                  {event.venue.name}
                </div>
                <div style={{ color: "var(--fg-1)", fontSize: 13 }}>
                  {event.venue.city}, {event.venue.state}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                borderTop: "1px solid var(--line)",
              }}
            >
              <div style={{ padding: "18px 24px", borderRight: "1px solid var(--line)" }}>
                <div className="t-eyebrow">{m.ui.capacidade}</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 24,
                    marginTop: 4,
                  }}
                >
                  {formatNumberLocale(event.venue.capacity, locale)}
                </div>
              </div>
              <div style={{ padding: "18px 24px", borderRight: "1px solid var(--line)" }}>
                <div className="t-eyebrow">{m.ui.cidade}</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 24,
                    marginTop: 4,
                  }}
                >
                  {event.venue.city}
                </div>
              </div>
              <div style={{ padding: "18px 24px" }}>
                <div className="t-eyebrow">{m.sports.sport}</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 24,
                    marginTop: 4,
                  }}
                >
                  {sportLabelLocale(sportKey, locale)}
                </div>
              </div>
            </div>
          </div>

          {/* Info accordion */}
          <div className="card" style={{ padding: "18px 24px" }}>
            <button
              onClick={() => setShowDescription((v) => !v)}
              style={{
                all: "unset",
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                width: "100%",
              }}
              aria-expanded={showDescription}
            >
              <div>
                <div className="t-eyebrow">{m.ui.detalhes}</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    marginTop: 2,
                  }}
                >
                  {m.event.infoTitle}
                </div>
              </div>
              <Icon.chevronDown
                size={18}
                style={{
                  marginLeft: "auto",
                  color: "var(--fg-2)",
                  transform: showDescription ? "rotate(180deg)" : "none",
                  transition: "transform .2s",
                }}
              />
            </button>
            {showDescription && (
              <div
                style={{
                  fontSize: 14,
                  color: "var(--fg-1)",
                  lineHeight: 1.6,
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: "1px solid var(--line)",
                }}
              >
                <p style={{ margin: "0 0 10px" }}>
                  {m.event.ruleGates}
                </p>
                <p style={{ margin: "0 0 10px" }}>
                  {m.event.ruleMinors}
                </p>
                <p style={{ margin: 0 }}>
                  {m.event.ruleRefund}
                </p>
              </div>
            )}
          </div>

          {/* Seat map */}
          <div className="card">
            <div
              style={{
                padding: "18px 24px",
                borderBottom: "1px solid var(--line)",
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div>
                <div className="t-eyebrow">
                  {isGeneral ? m.event.chooseCategory : m.event.chooseSeats}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    marginTop: 2,
                  }}
                >
                  {isGeneral ? m.event.categories : m.ui.mapaDaArena}
                </div>
              </div>
              <div
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--fg-2)",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  flexWrap: "wrap",
                }}
              >
                {/* The seat legend explains map colours; a category list has none. */}
                {!isGeneral && (
                  <>
                    <Legend color="var(--seat-available)" label={m.event.legendAvailable} />
                    <Legend color="var(--seat-premium)" label="Premium" />
                    <Legend color="var(--seat-selected)" label={m.ui.selecionado} />
                    <Legend color="var(--seat-unavailable)" label={m.event.legendUnavailable} />
                  </>
                )}
              </div>
            </div>

            <div style={{ padding: 16 }}>
              {isSoldOut ? (
                <div style={{ padding: "48px 24px", textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 32,
                      color: "var(--danger-soft)",
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {m.event.soldOut}
                  </div>
                  <p
                    style={{
                      color: "var(--fg-2)",
                      fontSize: 13,
                      marginTop: 8,
                      marginBottom: 24,
                    }}
                  >
                    {m.event.allSeatsSold}
                  </p>
                  {!waitlistSubmitted ? (
                    <form
                      onSubmit={handleWaitlist}
                      style={{
                        maxWidth: 360,
                        margin: "0 auto",
                        display: "flex",
                        gap: 8,
                      }}
                    >
                      <input
                        type="email"
                        required
                        className="input"
                        placeholder={m.ui.seuEmailComBr}
                        value={waitlistEmail}
                        onChange={(e) => setWaitlistEmail(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary btn-sm">
                        {m.event.joinWaitlist}
                      </button>
                    </form>
                  ) : (
                    <p style={{ color: "var(--fg-1)", fontSize: 13 }}>
                      {m.event.waitlistJoined}
                    </p>
                  )}
                </div>
              ) : seatsLoading ? (
                <SeatMapSkeleton />
              ) : isGeneral ? (
                <GeneralAdmissionPicker
                  seats={seats}
                  onSelectionChange={setSelectedSeats}
                  maxSelectable={6}
                  currency={event.currency}
                />
              ) : (
                <StadiumMap
                  seats={seats}
                  venue={event.venue}
                  onSelectionChange={setSelectedSeats}
                  maxSelectable={6}
                  sport={event.sport}
                />
              )}
            </div>
          </div>

          {/* Resale */}
          <div className="card">
            <div style={{ padding: "18px 24px", borderBottom: "1px solid var(--line)" }}>
              <div className="t-eyebrow">{m.event.supporters}</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 22,
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                  marginTop: 2,
                }}
              >
                {m.event.resale}
              </div>
              <div style={{ color: "var(--fg-2)", fontSize: 13, marginTop: 4 }}>
                {resaleLoading
                  ? m.ui.carregandoOfertas
                  : resaleRows.length === 0
                    ? m.event.resaleEmpty
                    : plural(m.event.resaleCount, resaleRows.length)}
              </div>
            </div>
            {resaleRows.length > 0 && (
              <div>
                {resaleRows.map((row) => (
                  <div
                    key={row.id}
                    style={{
                      padding: "16px 24px",
                      borderBottom: "1px solid var(--line)",
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto",
                      gap: 24,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{row.section}</div>
                      <div
                        style={{
                          color: "var(--fg-2)",
                          fontSize: 12,
                          marginTop: 2,
                        }}
                      >
                        {t(m.event.rowSeat, { row: row.row ?? "—", seat: row.number ?? "—" })}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 22,
                        color: "var(--brand-magenta)",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {formatCurrencyLocale(row.priceCents, locale)}
                    </div>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        const path = `/checkout/resale/${row.id}`;
                        if (!accessToken) {
                          router.push(`/login?redirect=${encodeURIComponent(path)}`);
                          return;
                        }
                        router.push(path);
                      }}
                    >
                      {m.event.buy}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── ORDER SUMMARY ─────────────────────────────────────────── */}
        <aside style={{ position: "sticky", top: 96, alignSelf: "flex-start" }}>
          <div className="card" style={{ padding: 24 }}>
            <div className="t-eyebrow" style={{ marginBottom: 12 }}>
              {m.event.orderSummary}
            </div>
            {selectedSeats.length === 0 ? (
              <>
                <div
                  style={{
                    color: "var(--fg-1)",
                    fontSize: 14,
                    lineHeight: 1.5,
                    marginBottom: 20,
                  }}
                >
                  {isSoldOut
                    ? m.event.soldOutSeeResale
                    : m.event.pickSeatsHint}
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%" }}
                  disabled
                >
                  {isSoldOut ? m.event.soldOut : m.event.pickASeat}
                </button>
              </>
            ) : (
              <>
                <div
                  style={{
                    padding: "14px 16px",
                    background: "var(--bg-3)",
                    borderRadius: 12,
                    marginBottom: 16,
                    display: "grid",
                    gap: 8,
                  }}
                >
                  {selectedSeats.map((seat) => (
                    <div
                      key={seat.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                      }}
                    >
                      <span style={{ color: "var(--fg-1)" }}>
                        {seat.section} · {seat.row}
                        {seat.number}
                      </span>
                      <span
                        className="t-mono"
                        style={{ color: "var(--fg-0)" }}
                      >
                        {formatCurrencyLocale(seat.priceCents, locale)}
                      </span>
                    </div>
                  ))}
                  <div
                    style={{
                      borderTop: "1px solid var(--line)",
                      paddingTop: 10,
                      marginTop: 4,
                      display: "grid",
                      gap: 6,
                      fontSize: 13,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "var(--fg-1)",
                      }}
                    >
                      <span>{m.ui.subtotal}</span>
                      <span className="t-mono">{formatCurrencyLocale(subtotalCents, locale)}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "var(--fg-1)",
                      }}
                    >
                      <span>{m.ui.taxa}{event.serviceFeePercent}%)</span>
                      <span className="t-mono">{formatCurrencyLocale(feeCents, locale)}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 4,
                      }}
                    >
                      <span className="t-eyebrow">{m.ui.total}</span>
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: 26,
                        }}
                      >
                        {formatCurrencyLocale(totalCents, locale)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%" }}
                  onClick={handleAddToCart}
                >
                  <Icon.ticket size={18} /> {t(m.event.addToCart, { count: selectedSeats.length })}
                </button>
              </>
            )}
            <div
              style={{
                color: "var(--fg-2)",
                fontSize: 12,
                marginTop: 14,
                lineHeight: 1.5,
              }}
            >
              {m.event.holdNotice}
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <Link
              href={`/search?org=${orgSlug}`}
              style={{
                color: "var(--brand-magenta)",
                fontSize: 13,
                textDecoration: "none",
              }}
            >
              {m.event.seeOtherEvents}
            </Link>
          </div>
        </aside>
      </section>

      {/* Mobile sticky CTA */}
      {selectedSeats.length > 0 && (
        <div
          className="mobile-cta"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 30,
            background: "var(--bg-1)",
            borderTop: "1px solid var(--line)",
            padding: "12px 16px",
            display: "none",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, color: "var(--fg-2)" }}>
              {selectedSeats.length} assento{selectedSeats.length > 1 ? "s" : ""}
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 18,
                letterSpacing: "0.02em",
              }}
            >
              {formatCurrencyLocale(totalCents, locale)}
            </div>
          </div>
          <button onClick={handleAddToCart} className="btn btn-primary btn-sm">
            {m.event.add}
          </button>
        </div>
      )}
    </MainLayout>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span
        style={{ width: 10, height: 10, background: color, borderRadius: 2 }}
      />
      {label}
    </span>
  );
}
