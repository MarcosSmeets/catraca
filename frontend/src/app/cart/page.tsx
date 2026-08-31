"use client";

import { useState, useEffect } from "react";
import { isSingleEvent } from "@/lib/event-format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, formatDateLocale, plural, t } from "@/lib/i18n";
import { useCartStore } from "@/store/cart";
import { DEFAULT_PUBLIC_ORG_SLUG } from "@/lib/default-org-slug";
import { SPORTS, getSportKey, FALLBACK_SPORT_META } from "@/lib/sports";

function useCountdown(initialSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const isExpired = secondsLeft <= 0;
  const isUrgent = secondsLeft <= 120;

  return {
    display: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    isExpired,
    isUrgent,
    secondsLeft,
    total: initialSeconds,
  };
}

const RESERVATION_SECONDS = 10 * 60;

export default function CartPage() {
  const { locale, m } = useTranslations();
  const router = useRouter();
  const { items, event, organizationSlug, removeSeat, clearCart, secondsRemaining } =
    useCartStore();
  const orgForLinks = organizationSlug ?? DEFAULT_PUBLIC_ORG_SLUG;

  const initial = secondsRemaining();
  const countdown = useCountdown(initial);

  const cartSeats = items.map((i) => i.seat);
  const subtotal = cartSeats.reduce((sum, s) => sum + s.priceCents, 0);
  const fee = event ? Math.round(subtotal * (event.serviceFeePercent / 100)) : 0;
  const total = subtotal + fee;

  useEffect(() => {
    if (countdown.isExpired && items.length > 0) {
      clearCart();
    }
  }, [countdown.isExpired, items.length, clearCart]);

  const sportKey = event ? getSportKey(event.sport) ?? "futebol" : "futebol";
  const meta = SPORTS[sportKey] ?? FALLBACK_SPORT_META;
  const SportIcon = Icon[meta.icon];

  const timerBarCount = Math.ceil(
    (countdown.secondsLeft / (countdown.total || RESERVATION_SECONDS)) * 5,
  );

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
        <div className="t-eyebrow">{m.checkout.cartEyebrow}</div>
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
          {m.checkout.cartTitle}
        </h1>

        {cartSeats.length === 0 ? (
          <div
            style={{
              padding: 64,
              textAlign: "center",
              color: "var(--fg-2)",
              background: "var(--bg-1)",
              borderRadius: 16,
              border: "1px dashed var(--line)",
              maxWidth: 480,
              margin: "0 auto",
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
            {m.checkout.cartEmpty}
            <div style={{ marginTop: 16 }}>
              <Link
                href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
                className="btn btn-primary btn-sm"
                style={{ textDecoration: "none" }}
              >
                {m.common.exploreEvents}
              </Link>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr minmax(280px, 360px)",
              gap: 24,
            }}
            className="cart-grid"
          >
            <div style={{ display: "grid", gap: 16, minWidth: 0 }}>
              {/* Timer */}
              <div
                className="card"
                style={{
                  padding: "20px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  borderColor: countdown.isUrgent
                    ? "var(--danger-soft)"
                    : "var(--brand-magenta-border)",
                }}
                role="timer"
                aria-live="polite"
              >
                <div
                  style={{
                    color: countdown.isUrgent
                      ? "var(--danger-soft)"
                      : "var(--brand-magenta)",
                  }}
                >
                  <Icon.clock size={22} />
                </div>
                <div>
                  <div className="t-eyebrow">
                    {countdown.isExpired ? m.checkout.reservationExpired : m.checkout.reservationExpiresIn}
                  </div>
                  {!countdown.isExpired && (
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 34,
                        letterSpacing: "0.04em",
                        color: countdown.isUrgent
                          ? "var(--danger-soft)"
                          : "var(--brand-magenta)",
                        marginTop: 2,
                        lineHeight: 1,
                      }}
                    >
                      {countdown.display}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    marginLeft: "auto",
                    display: "flex",
                    gap: 4,
                    alignItems: "center",
                  }}
                >
                  {countdown.isExpired ? (
                    <Link
                      href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
                      className="btn btn-secondary btn-sm"
                      style={{ textDecoration: "none" }}
                    >
                      {m.checkout.selectAgain}
                    </Link>
                  ) : (
                    Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        style={{
                          width: 28,
                          height: 4,
                          background:
                            i < timerBarCount
                              ? countdown.isUrgent
                                ? "var(--danger-soft)"
                                : "var(--brand-magenta)"
                              : "var(--bg-4)",
                          borderRadius: 2,
                        }}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Items */}
              {event &&
                cartSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="card"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "160px 1fr auto auto",
                      gap: 20,
                      alignItems: "center",
                      padding: 16,
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        aspectRatio: "4/3",
                        borderRadius: 10,
                        overflow: "hidden",
                        background: `linear-gradient(135deg, ${meta.soft}, var(--bg-1))`,
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}22 0 2px, transparent 2px 12px)`,
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "grid",
                          placeItems: "center",
                          color: meta.color,
                          opacity: 0.25,
                        }}
                      >
                        <SportIcon size={56} stroke={1.3} />
                      </div>
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: 10,
                          color: "var(--fg-2)",
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                        }}
                      >
                        {event.league}
                      </div>
                      <div
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: 22,
                          textTransform: "uppercase",
                          letterSpacing: "0.02em",
                          marginTop: 4,
                        }}
                      >
                        {isSingleEvent(event) ? event.title : (<>{event.homeTeam} <span style={{ color: "var(--fg-2)" }}>vs</span>{" "}
                        {event.awayTeam}</>)}
                      </div>
                      <div
                        style={{
                          color: "var(--fg-1)",
                          fontSize: 13,
                          marginTop: 4,
                        }}
                      >
                        {formatDateLocale(event.startsAt, locale, event.timeZone)}
                      </div>
                      <div
                        style={{
                          color: "var(--fg-2)",
                          fontSize: 13,
                          marginTop: 4,
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {t(m.checkout.seatDetail, { section: seat.section, row: seat.row, seat: seat.number })}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 22,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {formatCurrencyLocale(seat.priceCents, locale)}
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeSeat(seat.id)}
                      title={m.common.remove}
                      style={{ color: "var(--fg-2)" }}
                      aria-label={t(m.checkout.removeSeat, { row: seat.row, number: seat.number })}
                    >
                      <Icon.trash size={16} />
                    </button>
                  </div>
                ))}

              {event && (
                <Link
                  href={`/e/${orgForLinks}/events/${event.id}`}
                  style={{
                    color: "var(--fg-1)",
                    fontSize: 13,
                    textDecoration: "none",
                  }}
                >
                  {m.checkout.addMoreSeats}
                </Link>
              )}
            </div>

            {/* Summary */}
            <aside style={{ position: "sticky", top: 96, alignSelf: "flex-start" }}>
              <div className="card" style={{ padding: 24 }}>
                <div className="t-eyebrow" style={{ marginBottom: 18 }}>
                  {m.checkout.summary}
                </div>
                <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--fg-1)" }}>
                      {plural(m.checkout.ticketCount, cartSeats.length)}
                    </span>
                    <span className="t-mono">{formatCurrencyLocale(subtotal, locale)}</span>
                  </div>
                  {event && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ color: "var(--fg-1)" }}>
                        {t(m.checkout.buyerServiceFee, { percent: event.serviceFeePercent })}
                      </span>
                      <span className="t-mono">{formatCurrencyLocale(fee, locale)}</span>
                    </div>
                  )}
                  <div
                    style={{
                      height: 1,
                      background: "var(--line)",
                      margin: "4px 0",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        color: "var(--fg-1)",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        fontWeight: 600,
                      }}
                    >
                      {m.common.total}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 28,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {formatCurrencyLocale(total, locale)}
                    </span>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%", marginTop: 20 }}
                  disabled={countdown.isExpired}
                  onClick={() => router.push("/checkout")}
                >
                  {m.checkout.placeOrder}
                </button>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    justifyContent: "center",
                    color: "var(--fg-2)",
                    fontSize: 11,
                    marginTop: 12,
                    fontFamily: "var(--font-mono)",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  <Icon.lock size={12} /> {m.checkout.securePayment}
                </div>
                <div
                  style={{
                    color: "var(--fg-2)",
                    fontSize: 12,
                    marginTop: 12,
                    lineHeight: 1.5,
                  }}
                >
                  {m.checkout.paymentNote}
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
