"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import { TicketFace } from "@/components/features/tickets/TicketPass";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import { TicketSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate, type Ticket } from "@/lib/mock-data";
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
      toast.error("Informe um preço válido em reais.");
      return;
    }
    if (!resaleQuote?.eligible || resaleQuote.priceCents !== cents) {
      toast.error("Aguarde a validação do preço antes de anunciar.");
      return;
    }
    try {
      setListingActivationPending(true);
      await createListing.mutateAsync({ ticketId, priceCents: cents });
      setPriceReais("");
      setResaleOpen(false);
      toast.success("Ingresso anunciado na revenda.");
    } catch (e: unknown) {
      setListingActivationPending(false);
      toast.error(e instanceof Error ? e.message : "Não foi possível anunciar.");
    }
  }

  async function handleCancelListing() {
    if (!activeListing) return;
    try {
      setListingActivationPending(false);
      await cancelListing.mutateAsync(activeListing.id);
      setResaleOpen(false);
      toast.success("Anúncio cancelado.");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Não foi possível cancelar.");
    }
  }

  function handleShare() {
    if (!ticket) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: ev ? `Ingresso — ${ev.homeTeam} vs ${ev.awayTeam}` : "Meu Ingresso",
        text: ev
          ? `Meu ingresso para ${ev.homeTeam} vs ${ev.awayTeam}`
          : "Meu ingresso Catraca",
        url: window.location.href,
      });
    } else if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copiado!");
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
            Ingresso não encontrado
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
            ← Voltar para meus ingressos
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
            Meus ingressos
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
          {isListed && <span className="badge badge-magenta-soft"><Icon.refresh size={11} /> Anunciado</span>}
          {isValid && !isListed && !resaleStateUnavailable && (
            <span className="badge badge-success">
              <Icon.check size={11} /> Válido
            </span>
          )}
          {effStatus === "USED" && <span className="badge">Utilizado</span>}
          {effStatus === "EXPIRED" && <span className="badge">Expirado</span>}
          {effStatus === "CANCELLED" && (
            <span className="badge badge-danger">Cancelado</span>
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
            Este ingresso não foi utilizado — o evento já aconteceu.
          </p>
        )}

        {isListed && <p role="status" style={{ textAlign: "center", color: "var(--fg-1)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>QR e ações de titular ficam bloqueados enquanto este ingresso está anunciado.</p>}

        {resaleListingsLoading && (
          <p role="status" aria-live="polite" style={{ textAlign: "center", color: "var(--fg-2)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>
            Verificando a situação de revenda antes de liberar o QR…
          </p>
        )}

        {resaleListingsError && (
          <div role="alert" style={{ display: "grid", justifyItems: "center", gap: 10, textAlign: "center", color: "var(--fg-1)", fontSize: 13, margin: "0 auto 20px", maxWidth: 480 }}>
            <span>Não foi possível confirmar se este ingresso está anunciado. O QR e as ações permanecem bloqueados por segurança.</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void retryResaleListings()}>
              Tentar novamente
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
                <div className="t-eyebrow">Valor pago</div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 28,
                    marginTop: 4,
                    letterSpacing: "0.02em",
                  }}
                >
                  {formatCurrency(seat.priceCents)}
                </div>
              </div>
            )}
            <div className="card" style={{ padding: 20 }}>
              <div className="t-eyebrow">Comprado em</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 20,
                  marginTop: 4,
                  letterSpacing: "0.02em",
                }}
              >
                {formatDate(ticket.purchasedAt)}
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
            <Icon.share size={16} /> Compartilhar
          </button>
          {isValid && (
            <button
              className="btn btn-secondary"
              onClick={() => setResaleOpen(true)}
              disabled={listingTransitionPending || resaleStateUnavailable}
            >
              <Icon.refresh size={16} />
              {activeListing ? "Gerenciar anúncio" : "Anunciar na revenda"}
            </button>
          )}
          {actionsAllowed && (
            <button
              className="btn btn-secondary"
              onClick={() => setTransferOpen(true)}
            >
              <Icon.arrow size={16} /> Transferir
            </button>
          )}
          {actionsAllowed && !existingRefund && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ color: "var(--danger)" }}
              onClick={() => setRefundOpen(true)}
            >
              Solicitar reembolso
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
            Reembolso em andamento — {existingRefund.status.toLowerCase()}.{" "}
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
            ← Voltar para meus ingressos
          </Link>
        </div>
      </div>

      <Modal
        open={resaleOpen && !resaleStateUnavailable}
        onClose={() => setResaleOpen(false)}
        title={activeListing ? "Anúncio ativo" : "Anunciar na revenda"}
      >
        {activeListing ? (
          <div style={{ display: "grid", gap: 16 }}>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: 0 }}>
              Este ingresso está anunciado por{" "}
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--fg-0)",
                }}
              >
                {formatCurrency(activeListing.priceCents)}
              </span>
              . Cancele o anúncio para voltar a usar o QR.
            </p>
            <button
              className="btn btn-secondary"
              onClick={handleCancelListing}
              disabled={cancelListing.isPending}
            >
              {cancelListing.isPending ? "Cancelando…" : "Cancelar anúncio"}
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: 0 }}>Escolha o preço. A cotação abaixo confirma o limite, a taxa e seu valor líquido.</p>
            <Input
              label="Preço (R$)"
              type="text"
              inputMode="decimal"
              placeholder="ex: 120,00"
              value={priceReais}
              onChange={(e) => setPriceReais(e.target.value)}
            />
            {quoteError && <div role="alert" style={{ color: "var(--danger)", fontSize: 12 }}>Não foi possível validar este ingresso agora. Tente novamente.</div>}
            {resaleQuote && <div aria-live="polite" style={{ display: "grid", gap: 8, padding: 14, border: "1px solid var(--line)", borderRadius: 12, background: "var(--bg-1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>Valor original</span><strong className="t-mono">{formatCurrency(resaleQuote.originalPriceCents)}</strong></div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>Teto permitido</span><strong className="t-mono">{formatCurrency(resaleQuote.maxPriceCents)}</strong></div>
              {resaleQuote.feeCents != null && <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>Taxa Catraca (5%)</span><strong className="t-mono">− {formatCurrency(resaleQuote.feeCents)}</strong></div>}
              {resaleQuote.sellerNetCents != null && <div style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingTop: 10, borderTop: "1px solid var(--line)" }}><strong>Você recebe</strong><strong className="t-mono">{formatCurrency(resaleQuote.sellerNetCents)}</strong></div>}
              {!resaleQuote.eligible && <p role="alert" style={{ margin: 0, color: "var(--danger)", fontSize: 12 }}>Este ingresso ou preço não está elegível para revenda.</p>}
            </div>}
            <button
              className="btn btn-primary"
              onClick={handleCreateListing}
              disabled={createListing.isPending || quoteLoading || !resaleQuote?.eligible || resaleQuote.priceCents !== quotePriceCents}
            >
              {createListing.isPending ? "Anunciando…" : quoteLoading ? "Validando preço…" : "Anunciar ingresso"}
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
