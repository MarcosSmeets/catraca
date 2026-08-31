"use client";

import { useEffect, useMemo, useState } from "react";
import { eventHeadline } from "@/lib/event-format";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import SportBadge from "@/components/features/SportBadge";
import { TicketQr } from "@/components/features/tickets/TicketQr";
import Button from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api";
import { PENDING_CHECKOUT_ORDER_ID_KEY } from "@/lib/checkout-storage";
import { useTickets } from "@/lib/tickets-api";
import { downloadIcs } from "@/lib/ics";
import { share } from "@/lib/share";
import { type Order } from "@/lib/mock-data";
import { getSportKey } from "@/lib/sports";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, formatDateLocale, formatTimeLocale, plural, t } from "@/lib/i18n";

type Phase = "loading" | "paid" | "timeout" | "missing";

export default function CheckoutSuccessPage() {
  const { locale, m } = useTranslations();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [order, setOrder] = useState<Order | null>(null);
  const { data: allTickets = [] } = useTickets();

  const orderTickets = useMemo(
    () => (order ? allTickets.filter((t) => t.orderId === order.id) : []),
    [allTickets, order],
  );
  const firstTicket = orderTickets[0];
  const event = firstTicket?.event;
  const sportKey = event ? getSportKey(event.sport) : undefined;
  const [qrIndex, setQrIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = sessionStorage.getItem(PENDING_CHECKOUT_ORDER_ID_KEY);
    if (!id) {
      setPhase("missing");
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 45;

    const tick = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const o = await apiFetch<Order>(`/me/orders/${id}`);
        if (o.status === "PAID") {
          sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
          setOrder(o);
          setPhase("paid");
          return;
        }
      } catch {
        /* retry */
      }
      if (attempts >= maxAttempts) {
        setPhase("timeout");
        return;
      }
      setTimeout(tick, 2000);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleAddToCalendar() {
    if (!event || !order) return;
    downloadIcs({
      uid: `catraca-${order.id}@catraca.app`,
      title: eventHeadline(event, "×"),
      description: `Catraca · ${event.league}\n${m.checkout.orderRefPrefix} ${order.id}`,
      location: `${event.venueName}, ${event.venueCity}`,
      start: event.startsAt,
      url: `${window.location.origin}/tickets`,
    }, m.common.ticketFileName);
    toast.success(m.checkout.icsDownloaded);
  }

  async function handleShare(channel?: string) {
    if (!event) return;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const text = t(m.checkout.shareText, { match: eventHeadline(event, "×") });

    if (channel === "copy") {
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast.success(m.checkout.shareLinkCopied);
      return;
    }
    if (channel === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
      return;
    }
    const result = await share({ title: m.checkout.shareSheetTitle, text, url });
    if (result === "copied") toast.success(m.checkout.shareLinkCopied);
    else if (result === "shared") toast.success(m.checkout.shareDone);
    else toast.error(m.checkout.shareFailed);
  }

  if (phase === "missing") {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-20 text-center">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-4">
            {m.checkout.noOrderTitle}
          </h1>
          <div className="flex flex-col gap-3">
            <Button fullWidth onClick={() => router.push("/tickets")}>{m.tickets.myTickets}</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (phase === "loading") {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-3">{m.checkout.paymentEyebrow}</p>
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-2">
            {m.checkout.confirmingTitle}
          </h1>
          <p className="text-sm font-body text-on-surface/50">
            {m.checkout.confirmingBody}
          </p>
        </div>
      </MainLayout>
    );
  }

  if (phase === "timeout" || !order) {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-20 text-center">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-4">
            {m.checkout.stillProcessing}
          </h1>
          <Button fullWidth onClick={() => router.push("/tickets")}>{m.tickets.myTickets}</Button>
        </div>
      </MainLayout>
    );
  }

  const currentTicket = orderTickets[qrIndex] ?? firstTicket;
  const orderRef = `CTR-${order.id.slice(-8).toUpperCase()}`;
  const sportSoft =
    sportKey === "futebol"
      ? "var(--sport-futebol-soft)"
      : sportKey === "basquete"
        ? "var(--sport-basquete-soft)"
        : sportKey === "volei"
          ? "var(--sport-volei-soft)"
          : "var(--brand-magenta-soft)";
  const sportColor =
    sportKey === "futebol"
      ? "var(--sport-futebol)"
      : sportKey === "basquete"
        ? "var(--sport-basquete)"
        : sportKey === "volei"
          ? "var(--sport-volei)"
          : "var(--brand-magenta)";

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        {/* Hero */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "48px 40px 40px",
            background: "linear-gradient(135deg, var(--brand-magenta-soft) 0%, var(--bg-1) 60%)",
            border: "1px solid var(--brand-magenta-border)",
            borderRadius: "var(--r-5)",
            marginBottom: 24,
          }}
        >
          <Confetti />
          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: 28,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: "var(--success)",
                color: "oklch(0.08 0 0)",
                display: "grid",
                placeItems: "center",
                boxShadow: "0 0 0 8px oklch(0.72 0.17 150 / 0.2)",
              }}
            >
              <Icon.check size={40} stroke={3} />
            </div>
            <div>
              <div className="t-eyebrow" style={{ color: "var(--success)" }}>
                {m.checkout.paymentConfirmedAt}{" "}
                {formatTimeLocale(order.createdAt, locale)}
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(40px, 6vw, 68px)",
                  textTransform: "uppercase",
                  margin: "6px 0 6px",
                  letterSpacing: "0.02em",
                  fontWeight: 500,
                  lineHeight: 0.9,
                }}
              >
                {m.checkout.goingToPrefix}{" "}
                <span style={{ color: "var(--brand-magenta)" }}>
                  {event?.venueName ?? m.checkout.goingToFallback}
                </span>
                .
              </h1>
              <p style={{ color: "var(--fg-1)", fontSize: 15, margin: 0 }}>
                {plural(m.checkout.ticketsIssued, orderTickets.length)}{" "}
                {m.checkout.orderRefPrefix}{" "}
                <b style={{ fontFamily: "var(--font-mono)", color: "var(--fg-0)" }}>{orderRef}</b>.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24 }}>
          <div>
            {/* Ticket card */}
            {event && (
              <div
                style={{
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  overflow: "hidden",
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    padding: "22px 26px",
                    background: `linear-gradient(90deg, ${sportSoft}, var(--bg-2))`,
                    borderBottom: "1px dashed var(--line)",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <span
                    style={{ width: 4, height: 40, borderRadius: 2, background: sportColor }}
                  />
                  <div style={{ flex: 1 }}>
                    {sportKey && <SportBadge sport={sportKey} />}
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 26,
                        textTransform: "uppercase",
                        letterSpacing: "0.02em",
                        marginTop: 6,
                        lineHeight: 1,
                      }}
                    >
                      {eventHeadline(event, "×")}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--fg-2)",
                        marginTop: 4,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {event.league}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 34,
                        color: "var(--brand-magenta)",
                        letterSpacing: "0.02em",
                        lineHeight: 1,
                      }}
                    >
                      {new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(event.startsAt))}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--fg-2)",
                        fontFamily: "var(--font-mono)",
                        marginTop: 4,
                      }}
                    >
                      {formatDateLocale(event.startsAt, locale).split(",")[0]}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "20px 26px",
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 20,
                  }}
                >
                  <Field
                    k={m.discovery.venue}
                    v={event.venueName}
                    s={`${event.venueCity}`}
                    accent
                  />
                  <Field
                    k={m.tickets.section}
                    v={firstTicket?.seat?.section ?? "—"}
                    s={
                      firstTicket?.seat
                        ? `${t(m.checkout.rowSeat, { row: firstTicket.seat.row, seat: firstTicket.seat.number })}${orderTickets.length > 1 ? t(m.checkout.plusMore, { count: orderTickets.length - 1 }) : ""}`
                        : ""
                    }
                  />
                  <Field k={m.checkout.gatesLabel} v={m.checkout.gatesValue} s={m.checkout.gatesHint} accent />
                  <Field k={m.checkout.orderRefPrefix} v={orderRef} s={`${formatCurrencyLocale(order.totalCents, locale)} · ${m.checkout.paidWithCard}`} />
                </div>
              </div>
            )}

            {/* Add to wallet / calendar */}
            <Section title={m.checkout.addSomewhereTitle}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                <WalletTile
                  label="Apple Wallet"
                  sub={m.checkout.appleWalletSub}
                  bg="white"
                  fg="oklch(0.1 0 0)"
                  onClick={() =>
                    window.open(`/api/tickets/${firstTicket?.id}/apple-pass`, "_blank")
                  }
                  icon={
                    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
                      <path
                        fill="currentColor"
                        d="M17.05 12.04c.02 2.97 2.59 3.96 2.62 3.97-.02.07-.41 1.39-1.35 2.75-.81 1.17-1.64 2.33-2.96 2.35-1.3.03-1.71-.77-3.19-.77-1.48 0-1.94.74-3.17.8-1.27.05-2.24-1.26-3.05-2.43-1.67-2.4-2.94-6.79-1.23-9.75.85-1.47 2.37-2.4 4.02-2.42 1.25-.03 2.43.84 3.19.84.76 0 2.2-1.04 3.7-.89.63.03 2.4.25 3.54 1.92-.09.06-2.11 1.23-2.12 3.63ZM14.59 5.09c.7-.85 1.16-2.03 1.03-3.21-1 .04-2.21.66-2.93 1.51-.65.75-1.21 1.95-1.06 3.1 1.11.09 2.25-.56 2.96-1.4Z"
                      />
                    </svg>
                  }
                />
                <WalletTile
                  label="Google Wallet"
                  sub={m.checkout.googleWalletSub}
                  bg="var(--info)"
                  fg="white"
                  onClick={() =>
                    window.open(`/api/tickets/${firstTicket?.id}/google-pass`, "_blank")
                  }
                  icon={
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 8H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zM3 8l9 6 9-6" />
                    </svg>
                  }
                />
                <WalletTile
                  label={m.checkout.addToCalendar}
                  sub={m.checkout.calendarSub}
                  bg="var(--bg-3)"
                  fg="var(--fg-0)"
                  onClick={handleAddToCalendar}
                  icon={<Icon.calendar size={22} />}
                />
              </div>
            </Section>

            {/* Share */}
            <Section title={m.checkout.shareTitle}>
              <div
                style={{
                  padding: 22,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    background: "var(--brand-magenta-soft)",
                    color: "var(--brand-magenta)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon.share size={26} />
                </div>
                <div style={{ flex: "1 1 220px" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 20,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {m.checkout.shareCallFriends}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4 }}>
                    {m.checkout.shareNetworkHint}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleShare("whatsapp")}
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleShare("copy")}
                  >
                    {m.checkout.shareCopyLink}
                  </button>
                </div>
              </div>
            </Section>

            {/* Next steps */}
            <Section title={m.checkout.matchdayTitle}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                <NextStepCard
                  n="01"
                  title={m.checkout.stepMatchdayTitle}
                  sub={m.checkout.stepMatchdaySub}
                  href="/"
                />
                <NextStepCard
                  n="02"
                  title={m.checkout.stepTransferTitle}
                  sub={m.checkout.stepTransferSub}
                  href={firstTicket ? `/tickets/${firstTicket.id}` : undefined}
                />
                <NextStepCard
                  n="03"
                  title={m.checkout.stepPassportTitle}
                  sub={m.checkout.stepPassportSub}
                  href="/profile/passaporte"
                />
              </div>
            </Section>
          </div>

          {/* QR aside */}
          <aside>
            <div
              style={{
                padding: 24,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 14,
                textAlign: "center",
                position: "sticky",
                top: 88,
              }}
            >
              <div className="t-eyebrow">{m.checkout.showAtGate}</div>
              {currentTicket ? (
                <div
                  style={{
                    marginTop: 18,
                    padding: 16,
                    background: "white",
                    borderRadius: 12,
                    display: "inline-block",
                  }}
                >
                  <TicketQr value={currentTicket.qrCode} size={180} />
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 18,
                    width: 180,
                    height: 180,
                    background: "var(--bg-3)",
                    borderRadius: 12,
                    margin: "18px auto 0",
                  }}
                />
              )}
              {currentTicket && (
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 12,
                    letterSpacing: "0.08em",
                    color: "var(--fg-1)",
                    marginTop: 16,
                    wordBreak: "break-all",
                  }}
                >
                  {currentTicket.qrCode}
                </div>
              )}
              {orderTickets.length > 1 && (
                <div style={{ fontSize: 11, color: "var(--fg-3)", marginTop: 6 }}>
                  {t(m.checkout.qrOfTotal, { index: qrIndex + 1, total: orderTickets.length })} ·{" "}
                  <button
                    type="button"
                    onClick={() => setQrIndex((i) => (i + 1) % orderTickets.length)}
                    className="btn btn-ghost btn-sm"
                    style={{ padding: "2px 6px", fontSize: 11, color: "var(--brand-magenta)" }}
                  >
                    {m.checkout.nextQr}
                  </button>
                </div>
              )}

              <Link
                href="/tickets"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: 18, justifyContent: "center" }}
              >
                <Icon.ticket size={15} /> {m.checkout.seeMyTickets}
              </Link>
              <Link
                href={`/orders/${order.id}`}
                className="btn btn-secondary btn-sm"
                style={{ width: "100%", marginTop: 8, justifyContent: "center" }}
              >
                {m.checkout.downloadInvoice}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </MainLayout>
  );
}

function Field({ k, v, s, accent }: { k: string; v: string; s: string; accent?: boolean }) {
  return (
    <div>
      <div className="t-eyebrow" style={{ fontSize: 9 }}>
        {k}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          marginTop: 4,
          color: accent ? "var(--brand-magenta)" : "var(--fg-0)",
        }}
      >
        {v}
      </div>
      {s && (
        <div
          style={{
            fontSize: 11,
            color: "var(--fg-2)",
            marginTop: 2,
            fontFamily: "var(--font-mono)",
          }}
        >
          {s}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 20 }}>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 20,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "0 0 14px",
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function WalletTile({
  label,
  sub,
  bg,
  fg,
  icon,
  onClick,
}: {
  label: string;
  sub: string;
  bg: string;
  fg: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "18px",
        background: bg,
        color: fg,
        border: "1px solid var(--line)",
        borderRadius: 14,
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {icon}
        <div
          style={{
            fontWeight: 700,
            fontSize: 13,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </div>
      </div>
      <div style={{ fontSize: 11, opacity: 0.8, marginTop: 10, lineHeight: 1.4 }}>{sub}</div>
    </button>
  );
}

function NextStepCard({
  n,
  title,
  sub,
  href,
}: {
  n: string;
  title: string;
  sub: string;
  href?: string;
}) {
  const { locale, m } = useTranslations();
  const content = (
    <>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          color: "var(--bg-4)",
          letterSpacing: "0.02em",
          lineHeight: 1,
        }}
      >
        {n}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 18,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          marginTop: 8,
          color: "var(--fg-0)",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 6, lineHeight: 1.5 }}>{sub}</div>
      {href && (
        <div
          style={{
            color: "var(--brand-magenta)",
            fontSize: 11,
            fontWeight: 700,
            marginTop: 12,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          {m.checkout.openLink}
        </div>
      )}
    </>
  );
  const style: React.CSSProperties = {
    padding: 20,
    background: "var(--bg-2)",
    border: "1px solid var(--line)",
    borderRadius: 14,
    textDecoration: "none",
    color: "inherit",
    display: "block",
  };
  return href ? (
    <Link href={href} style={style}>
      {content}
    </Link>
  ) : (
    <div style={style}>{content}</div>
  );
}

function Confetti() {
  const colors = ["var(--brand-magenta)", "var(--sport-futebol)", "var(--warn)", "var(--info)"];
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 28 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            position: "absolute",
            left: `${(i * 47) % 100}%`,
            top: `${(i * 23) % 100}%`,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: colors[i % 4],
            opacity: 0.45 + (i % 3) * 0.15,
            transform: `rotate(${i * 17}deg)`,
          }}
        />
      ))}
    </div>
  );
}
