"use client";

import type { Messages } from "@/lib/i18n";
import { formatCurrencyLocale, formatDateOnlyLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import React, { useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

import { useOrder } from "@/lib/orders-api";
import { useRefundForOrder } from "@/lib/refund-api";
import { RefundModal } from "@/components/features/refunds/RefundModal";
import { RefundTimeline } from "@/components/features/refunds/RefundTimeline";

interface Props {
  params: Promise<{ id: string }>;
}

function orderStatusLabels(m: Messages): Record<string, string> {
  return {
    PAID: m.ui.pago,
    PENDING: m.ui.pendente,
    FAILED: m.ui.falhou,
    REFUNDED: m.ui.reembolsado,
  };
}

const ORDER_STATUS_VARIANTS: Record<string, "vibe" | "status" | "outline"> = {
  PAID: "vibe",
  PENDING: "status",
  FAILED: "outline",
  REFUNDED: "outline",
};

export default function OrderPage({ params }: Props) {
  const { locale, m } = useTranslations();
  const ORDER_STATUS_LABELS = orderStatusLabels(m);
  const { id } = React.use(params);
  const { data: order, isLoading } = useOrder(id);
  const { data: refund } = useRefundForOrder(order?.id);
  const [refundOpen, setRefundOpen] = useState(false);

  const refundEligible =
    order?.status === "PAID" && !refund;

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-6 py-10">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-surface-dim rounded-sm w-1/3" />
            <div className="h-40 bg-surface-dim rounded-md" />
            <div className="h-32 bg-surface-dim rounded-md" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!order) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-6 py-10 text-center">
          <p className="font-display font-bold text-xl text-on-surface/30 uppercase">{m.tickets.orderNotFound}</p>
          <Link href="/profile" className="text-sm text-on-surface/40 underline underline-offset-2 mt-4 block">
            {m.tickets.seeMyOrders}
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-1">
            {m.tickets.confirmation}
          </p>
          <h1 className="font-display font-black text-3xl md:text-4xl text-on-surface tracking-tight uppercase mb-2">
            {m.tickets.order}
          </h1>
          <p className="text-sm font-body text-on-surface/50">
            {m.tickets.orderNumber}{" "}
            <span className="font-medium text-on-surface">#{id.slice(0, 8).toUpperCase()}</span>
          </p>
        </div>

        {/* Status banner */}
        {order.status === "PAID" && (
          <div className="bg-accent/10 border border-accent/20 rounded-md px-5 py-4 flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-accent rounded-sm flex items-center justify-center shrink-0">
              <CheckIcon />
            </div>
            <div>
              <p className="font-display font-bold text-sm tracking-tight text-on-surface">
                {m.tickets.paymentConfirmedTitle}
              </p>
              <p className="text-xs font-body text-on-surface/50 mt-0.5">
                {m.tickets.ticketsGenerated}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-6">
          {/* Order summary */}
          <div className="bg-surface-lowest rounded-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xs uppercase tracking-widest text-on-surface/40">
                {m.event.orderSummary}
              </h2>
              <Badge
                label={ORDER_STATUS_LABELS[order.status] ?? order.status}
                variant={ORDER_STATUS_VARIANTS[order.status] ?? "outline"}
              />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between text-sm">
                <span className="font-body text-on-surface/50">
                  {order.reservationIds.length} ingresso{order.reservationIds.length > 1 ? "s" : ""}
                </span>
                <span className="font-body text-on-surface">—</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-body text-on-surface/50">{m.ui.data}</span>
                <span className="font-body text-on-surface">
                  {formatDateOnlyLocale(order.createdAt, locale)}
                </span>
              </div>
              <div className="pt-3 border-t border-outline-variant flex justify-between">
                <span className="font-display font-bold uppercase tracking-tight text-on-surface">
                  {m.tickets.totalPaidWithFees}
                </span>
                <span className="font-display font-black text-xl tracking-tight text-on-surface">
                  {formatCurrencyLocale(order.totalCents, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* Refund status */}
          {refund && (
            <div className="bg-surface-lowest rounded-md p-5">
              <h2 className="font-display font-bold text-xs uppercase tracking-widest text-on-surface/40 mb-4">
                {m.tickets.refundStatus}
              </h2>
              <RefundTimeline status={refund.status} events={refund.events} />
              {refund.notes && (
                <p style={{ marginTop: 16, fontSize: 12, color: "var(--fg-2)" }}>
                  Motivo: <b style={{ color: "var(--fg-1)" }}>{refund.notes}</b>
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/tickets" className="flex-1">
              <Button fullWidth>{m.checkout.seeMyTickets}</Button>
            </Link>
            <Link href="/search" className="flex-1">
              <Button fullWidth variant="secondary">{m.tickets.exploreMoreEvents}</Button>
            </Link>
          </div>

          {refundEligible && (
            <button
              type="button"
              onClick={() => setRefundOpen(true)}
              className="btn btn-ghost"
              style={{ alignSelf: "flex-start", fontSize: 13, color: "var(--danger)" }}
            >
              {m.tickets.requestRefundArrow}
            </button>
          )}
        </div>
      </div>
      <RefundModal orderId={id} open={refundOpen} onClose={() => setRefundOpen(false)} />
    </MainLayout>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
