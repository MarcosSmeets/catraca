"use client";

import { formatCurrencyLocale, formatDateLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { TicketFace } from "@/components/features/tickets/TicketPass";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { TicketSkeleton } from "@/components/ui/Skeleton";
import { type Ticket } from "@/lib/mock-data";
import { useTicket } from "@/lib/tickets-api";
import {
  useCancelResaleListingMutation,
  useCreateResaleListingMutation,
  useMyResaleListings,
  useResaleQuote,
} from "@/lib/resale-api";
import { toast } from "sonner";
import { TransferModal } from "@/components/features/tickets/TransferModal";
import { WalletButtons } from "@/components/features/tickets/WalletButtons";
import { RefundModal } from "@/components/features/refunds/RefundModal";
import { useRefundForOrder } from "@/lib/refund-api";

interface Props {
  params: Promise<{ id: string }>;
}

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

export default function TicketDetailPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const resolvedParams = React.use(params);
  const ticketId = resolvedParams.id;
  const { data: ticket, isLoading } = useTicket(ticketId);
  const {
    data: myResales,
    isLoading: resaleListingsLoading,
    isError: resaleListingsError,
    refetch: retryResaleListings,
  } = useMyResaleListings();
  const createListing = useCreateResaleListingMutation();
  const cancelListing = useCancelResaleListingMutation();

  const [resaleOpen, setResaleOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [priceReais, setPriceReais] = useState("");
  const [listingActivationPending, setListingActivationPending] = useState(false);

  const activeListing = useMemo(
    () => myResales?.find((l) => l.ticketId === ticketId && l.status === "active"),
    [myResales, ticketId],
  );
  const quotePriceCents = useMemo(() => { const value = Number(priceReais.replace(",", ".")); return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : undefined; }, [priceReais]);
  const { data: resaleQuote, isFetching: quoteLoading, isError: quoteError } = useResaleQuote(ticketId, quotePriceCents, resaleOpen && !activeListing);
  const { data: existingRefund } = useRefundForOrder(ticket?.orderId);

  const ev = ticket?.event;
  const seat = ticket?.seat;
  const effStatus = ticket ? effectiveStatus(ticket) : "";
  const listingTransitionPending = listingActivationPending || cancelListing.isPending;
  const isListed = !!activeListing || listingActivationPending;
  const resaleStateUnavailable = resaleListingsLoading || resaleListingsError;

  async function handleCreateListing() {
    const cents = quotePriceCents;
    if (!cents) {
      toast.error(m.tickets.invalidPrice);
      return;
    }
    if (!resaleQuote?.eligible || resaleQuote.priceCents !== cents) {
      toast.error(m.tickets.waitForQuote);
      return;
    }
    try {
      setListingActivationPending(true);
      await createListing.mutateAsync({ ticketId, priceCents: cents });
      setPriceReais("");
      setResaleOpen(false);
      toast.success(m.tickets.listed);
    } catch (e: unknown) {
      setListingActivationPending(false);
      toast.error(e instanceof Error ? e.message : m.tickets.listFailed);
    }
  }

  async function handleCancelListing() {
    if (!activeListing) return;
    try {
      setListingActivationPending(false);
      await cancelListing.mutateAsync(activeListing.id);
      setResaleOpen(false);
      toast.success(m.tickets.listingCancelled);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : m.tickets.cancelFailed);
    }
  }

  function handleShare() {
    if (!ticket) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: ev ? `${m.tickets.ticket} — ${ev.homeTeam} vs ${ev.awayTeam}` : m.tickets.shareTitle,
        text: ev
          ? `${m.tickets.shareTextPrefix} ${ev.homeTeam} vs ${ev.awayTeam}`
          : m.tickets.shareFallback,
        url: window.location.href,
      });
    } else if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(m.checkout.shareLinkCopied);
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div style={{ maxWidth: 880, margin: "0 auto", padding: "48px 32px" }}>
          <TicketSkeleton />
        </div>
      </MainLayout>
    );
  }

  if (!ticket) {
    return (
      <MainLayout>
        <div
          style={{
            maxWidth: 640,
            margin: "0 auto",
            padding: "48px 32px",
            textAlign: "center",
            color: "var(--fg-2)",
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
            }}
          >
            {m.tickets.notFound}
          </h1>
          <Link
            href="/tickets"
            style={{
              display: "inline-block",
              marginTop: 24,
              color: "var(--brand-magenta)",
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            {m.tickets.backToTickets}
          </Link>
        </div>
      </MainLayout>
    );
  }

  const showQr = ticket.status === "VALID" && effStatus !== "EXPIRED" && !isListed && !resaleStateUnavailable;
  const isValid = effStatus === "VALID";
  const actionsAllowed = isValid && !isListed && !listingTransitionPending && !resaleStateUnavailable;

  return (
    <MainLayout>
      <div style={{ maxWidth: 880, margin: "0 auto", padding: "48px 32px 80px" }}>
        {/* Breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: "var(--fg-2)",
            fontSize: 12,
            marginBottom: 32,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.06em",
          }}
        >
          <Link
            href="/tickets"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            {m.tickets.myTickets}
          </Link>
          <Icon.chevron size={12} />
          <span
            style={{
              color: "var(--fg-1)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {ev ? `${ev.homeTeam} vs ${ev.awayTeam}` : ticket.id.slice(0, 8).toUpperCase()}
          </span>
        </div>

        {/* Status badges */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 10,
            marginBottom: 18,
            flexWrap: "wrap",
          }}
        >
          {ev?.league && (
            <span className="badge badge-magenta-soft">{ev.league}</span>
          )}
          {isListed && <span className="badge badge-magenta-soft"><Icon.refresh size={11} /> {m.ui.anunciado}</span>}
          {isValid && !isListed && !resaleStateUnavailable && (
            <span className="badge badge-success">
              <Icon.check size={11} /> {m.tickets.statusValid}
            </span>
          )}
          {effStatus === "USED" && <span className="badge">{m.ui.utilizado}</span>}
          {effStatus === "EXPIRED" && <span className="badge">{m.ui.expirado}</span>}
          {effStatus === "CANCELLED" && (
            <span className="badge badge-danger">{m.ui.cancelado}</span>
          )}
        </div>

        {effStatus === "EXPIRED" && (
          <p
            style={{
              textAlign: "center",
              fontSize: 13,
              color: "var(--fg-2)",
              marginBottom: 20,
              maxWidth: 440,
              margin: "0 auto 20px",
            }}
          >
            {m.tickets.notUsedEventPassed}
          </p>
        )}

        {isListed && <p role="status" style={{ textAlign: "center", color: "var(--fg-1)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>{m.tickets.lockedWhileListed}</p>}

        {resaleListingsLoading && (
          <p role="status" aria-live="polite" style={{ textAlign: "center", color: "var(--fg-2)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>
            {m.tickets.checkingListing}
          </p>
        )}

        {resaleListingsError && (
          <div role="alert" style={{ display: "grid", justifyItems: "center", gap: 10, textAlign: "center", color: "var(--fg-1)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>
            <span>{m.tickets.listingCheckFailed}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void retryResaleListings()}>
              {m.common.retry}
            </button>
          </div>
        )}

        {/* Perforated ticket card */}
        <TicketFace ticket={ticket} showQr={showQr} />

        {/* Info cards */}
        {(seat || ticket.purchasedAt) && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginTop: 40,
              maxWidth: 560,
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            {seat && (
              <div className="card" style={{ padding: 20 }}>
                <div className="t-eyebrow">{m.tickets.amountPaid}</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 28,
                    marginTop: 4,
                    letterSpacing: "0.02em",
                  }}
                >
                  {formatCurrencyLocale(seat.priceCents, locale)}
                </div>
              </div>
            )}
            <div className="card" style={{ padding: 20 }}>
              <div className="t-eyebrow">{m.ui.compradoEm}</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 20,
                  marginTop: 4,
                  letterSpacing: "0.02em",
                }}
              >
                {formatDateLocale(ticket.purchasedAt, locale)}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div
          style={{
            display: "flex",
            gap: 10,
            marginTop: 32,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button className="btn btn-secondary" onClick={handleShare}>
            <Icon.share size={16} /> {m.ui.compartilhar}
          </button>
          {isValid && (
            <button
              className="btn btn-secondary"
              onClick={() => setResaleOpen(true)}
              disabled={listingTransitionPending || resaleStateUnavailable}
            >
              <Icon.refresh size={16} />
              {activeListing ? m.tickets.manageListing : m.tickets.listForResale}
            </button>
          )}
          {actionsAllowed && (
            <button
              className="btn btn-secondary"
              onClick={() => setTransferOpen(true)}
            >
              <Icon.arrow size={16} /> {m.tickets.transfer}
            </button>
          )}
          {actionsAllowed && !existingRefund && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ color: "var(--danger)" }}
              onClick={() => setRefundOpen(true)}
            >
              {m.tickets.refund}
            </button>
          )}
        </div>

        {existingRefund && (
          <div
            style={{
              maxWidth: 480,
              margin: "20px auto 0",
              padding: 14,
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: 10,
              fontSize: 13,
              textAlign: "center",
              color: "var(--fg-1)",
            }}
          >
            {m.tickets.refundInProgress} {existingRefund.status.toLowerCase()}.{" "}
            <Link href={`/orders/${ticket.orderId}`} style={{ color: "var(--brand-magenta)" }}>
              Ver status →
            </Link>
          </div>
        )}

        {actionsAllowed && (
          <div style={{ maxWidth: 360, margin: "24px auto 0" }}>
            <WalletButtons ticketId={ticketId} />
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Link
            href="/tickets"
            style={{
              color: "var(--brand-magenta)",
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            {m.tickets.backToTickets}
          </Link>
        </div>
      </div>

      <Modal
        open={resaleOpen && !resaleStateUnavailable}
        onClose={() => setResaleOpen(false)}
        title={activeListing ? m.tickets.activeListing : m.tickets.listForResale}
      >
        {activeListing ? (
          <div style={{ display: "grid", gap: 16 }}>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: 0 }}>
              {m.tickets.listedForBefore}{" "}
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--fg-0)",
                }}
              >
                {formatCurrencyLocale(activeListing.priceCents, locale)}
              </span>
              {m.tickets.listedForAfter}
            </p>
            <button
              className="btn btn-secondary"
              onClick={handleCancelListing}
              disabled={cancelListing.isPending}
            >
              {cancelListing.isPending ? m.ui.cancelando : m.tickets.cancelListing}
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: 0 }}>{m.tickets.pricingHint}</p>
            <Input
              label={m.tickets.priceLabel}
              type="text"
              inputMode="decimal"
              placeholder="ex: 120,00"
              value={priceReais}
              onChange={(e) => setPriceReais(e.target.value)}
            />
            {quoteError && <div role="alert" style={{ color: "var(--danger)", fontSize: 12 }}>{m.tickets.quoteFailed}</div>}
            {resaleQuote && <div aria-live="polite" style={{ display: "grid", gap: 8, padding: 14, border: "1px solid var(--line)", borderRadius: 12, background: "var(--bg-1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{m.tickets.originalValue}</span><strong className="t-mono">{formatCurrencyLocale(resaleQuote.originalPriceCents, locale)}</strong></div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{m.ui.tetoPermitido}</span><strong className="t-mono">{formatCurrencyLocale(resaleQuote.maxPriceCents, locale)}</strong></div>
              {resaleQuote.feeCents != null && <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{m.ui.taxaCatraca5}</span><strong className="t-mono">− {formatCurrencyLocale(resaleQuote.feeCents, locale)}</strong></div>}
              {resaleQuote.sellerNetCents != null && <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingTop: 10, borderTop: "1px solid var(--line)" }}><strong>{m.tickets.youReceive}</strong><strong className="t-mono">{formatCurrencyLocale(resaleQuote.sellerNetCents, locale)}</strong></div>}
              {!resaleQuote.eligible && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 12 }}>{m.tickets.notEligible}</p>}
            </div>}
            <button
              className="btn btn-primary"
              onClick={handleCreateListing}
              disabled={createListing.isPending || quoteLoading || !resaleQuote?.eligible || resaleQuote.priceCents !== quotePriceCents}
            >
              {createListing.isPending ? m.ui.anunciando : quoteLoading ? m.tickets.validatingPrice : m.tickets.listTicket}
            </button>
          </div>
        )}
      </Modal>
      <TransferModal ticketId={ticketId} open={transferOpen && actionsAllowed} onClose={() => setTransferOpen(false)} />
      {ticket?.orderId && actionsAllowed && (
        <RefundModal orderId={ticket.orderId} open={refundOpen} onClose={() => setRefundOpen(false)} />
      )}
    </MainLayout>
  );
}
