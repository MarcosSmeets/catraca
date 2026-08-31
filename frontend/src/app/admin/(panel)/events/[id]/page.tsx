"use client";

import { t, type Messages } from "@/lib/i18n";
import { eventHeadline } from "@/lib/event-format";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminGetEvent,
  adminPublishEvent,
  adminCancelEvent,
  adminListSections,
  adminListEventSeats,
} from "@/lib/admin-api";
import { Button } from "@/components/ui";
import type { EventStatus } from "@/lib/mock-data";
import type { Seat } from "@/lib/mock-data";

function statusLabels(m: Messages): Record<EventStatus, string> {
    return {
  DRAFT: m.admin.rascunho,
  ON_SALE: m.admin.aVenda,
  SOLD_OUT: m.admin.esgotado,
  CANCELLED: m.admin.cancelado,
  EXPIRED: m.admin.expirado,
};
}

const STATUS_COLORS: Record<EventStatus, string> = {
  DRAFT: "bg-surface-high text-on-surface/60",
  ON_SALE: "bg-accent/10 text-accent",
  SOLD_OUT: "bg-error/10 text-error",
  CANCELLED: "bg-surface-dim text-on-surface/40",
  EXPIRED: "bg-on-surface/5 text-on-surface/50",
};

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/40">
        {label}
      </p>
      <p className="text-sm font-body text-on-surface">{value}</p>
    </div>
  );
}

export default function AdminEventDetailPage() {
  const { locale, m } = useTranslations();
  const STATUS_LABELS = statusLabels(m);
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const {
    data: event,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-event", id],
    queryFn: () => adminGetEvent(id!),
    enabled: !!id,
  });

  const { data: sections } = useQuery({
    queryKey: ["admin-sections", id],
    queryFn: () => adminListSections(id),
    enabled: !!id,
  });

  const { data: seats } = useQuery({
    queryKey: ["admin-event-seats", id],
    queryFn: () => adminListEventSeats(id!),
    enabled: !!id,
  });

  const publishMutation = useMutation({
    mutationFn: adminPublishEvent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-events"] });
      qc.invalidateQueries({ queryKey: ["admin-event", id] });
    },
  });

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState("");
  const cancelMutation = useMutation({
    mutationFn: adminCancelEvent,
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["admin-events"] });
      qc.invalidateQueries({ queryKey: ["admin-event", id] });
      setCancelOpen(false);
      setCancelConfirm("");
      alert(t(m.admin.eventCancelledSummary, { tickets: data.ticketsAffected, refunds: data.refundsEnqueued }));
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 bg-surface-low rounded-sm animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError || !event) {
    return (
      <p className="text-sm font-body text-error bg-error/5 px-4 py-3 rounded-sm">
        {m.admin.eventoNaoEncontrado}
      </p>
    );
  }

  const status = event.status as EventStatus;

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/admin/events"
              className="text-xs font-body text-on-surface/40 hover:text-on-surface transition-colors"
            >
              {m.admin.eventos}
            </Link>
          </div>
          <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">
            {eventHeadline(event, "×")}
          </h1>
          <p className="text-on-surface/50 font-body text-sm">{event.title}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span
            className={[
              "inline-flex px-3 py-1 rounded-full text-xs font-display font-semibold",
              STATUS_COLORS[status],
            ].join(" ")}
          >
            {STATUS_LABELS[status]}
          </span>
          {status === "DRAFT" && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => publishMutation.mutate(id)}
              disabled={publishMutation.isPending}
            >
              {publishMutation.isPending ? m.admin.publicando : m.admin.publicarEvento}
            </Button>
          )}
          {(status === "ON_SALE" || status === "SOLD_OUT") && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCancelOpen(true)}
            >
              {m.admin.cancelarEvento}
            </Button>
          )}
        </div>
      </div>

      {cancelOpen && event && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4">
          <div className="w-full max-w-md bg-surface-lowest rounded-sm p-6 flex flex-col gap-4">
            <h2 className="font-display font-black text-lg text-on-surface tracking-tight">
              {m.admin.cancelarEvento2}
            </h2>
            <p className="text-sm font-body text-on-surface/70">
              {m.admin.estaAcaoMarcaOEvento} <strong>{m.admin.cancelado2}</strong>{m.admin.cancelaTodosOsIngressosVendidos}
            </p>
            <p className="text-xs font-body text-on-surface/50">
              {m.admin.paraConfirmarDigiteONome}{" "}
              <span className="font-display font-semibold text-on-surface">{event.title}</span>
            </p>
            <input
              type="text"
              value={cancelConfirm}
              onChange={(e) => setCancelConfirm(e.target.value)}
              className="w-full border border-outline-variant focus:border-primary rounded-sm px-3 py-2 text-sm font-body bg-surface-lowest text-on-surface outline-none"
              placeholder={event.title}
              autoFocus
            />
            {cancelMutation.isError && (
              <p className="text-xs font-body text-error">
                {(cancelMutation.error as Error)?.message ?? m.admin.falhaAoCancelarEvento}
              </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setCancelOpen(false);
                  setCancelConfirm("");
                }}
                disabled={cancelMutation.isPending}
              >
                {m.admin.voltar}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => cancelMutation.mutate(id)}
                disabled={cancelConfirm !== event.title || cancelMutation.isPending}
              >
                {cancelMutation.isPending ? m.admin.cancelando : m.admin.cancelarEvento3}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Info grid */}
      <div className="bg-surface-low border border-outline-variant rounded-sm p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <InfoRow label={m.admin.esporte} value={event.sport} />
        <InfoRow label={m.admin.liga} value={event.league} />
        <InfoRow label={m.admin.data} value={formatDate(event.startsAt)} />
        <InfoRow label={m.admin.estadio} value={event.venue?.name ?? "—"} />
        <InfoRow
          label={m.admin.precoMinimo}
          value={
            event.minPriceCents
              ? `R$ ${(event.minPriceCents / 100).toFixed(2)}`
              : "—"
          }
        />
        <InfoRow
          label={m.admin.precoMaximo}
          value={
            event.maxPriceCents
              ? `R$ ${(event.maxPriceCents / 100).toFixed(2)}`
              : "—"
          }
        />
        <InfoRow label={m.admin.taxaDeServico} value={`${event.serviceFeePercent}%`} />
        <InfoRow label={m.admin.assentos} value={String(seats?.length ?? "—")} />
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-black text-xl text-on-surface tracking-tight">
            {m.admin.secoes}
          </h2>
          <Link href={`/admin/events/${id}/sections/new`}>
            <Button variant="secondary" size="sm">
              {m.admin.novaSecao}
            </Button>
          </Link>
        </div>

        {!sections || sections.length === 0 ? (
          <p className="text-sm font-body text-on-surface/40 py-4 text-center">
            {m.admin.nenhumaSecaoCadastrada}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {sections.map((section) => (
              <div
                key={section.id}
                className="border border-outline-variant rounded-sm overflow-hidden bg-surface-low"
              >
                {section.imageUrl ? (
                  <div
                    className="h-24 bg-surface-high bg-cover bg-center"
                    style={{ backgroundImage: `url(${section.imageUrl})` }}
                  />
                ) : (
                  <div className="h-24 bg-surface-high flex items-center justify-center">
                    <span className="text-on-surface/20 text-xs font-body">{m.admin.semFoto}</span>
                  </div>
                )}
                <div className="px-3 py-2">
                  <p className="font-display font-semibold text-sm text-on-surface">
                    {section.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seats */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-black text-xl text-on-surface tracking-tight">
            {m.admin.assentos}{" "}
            <span className="font-body font-normal text-on-surface/40 text-base">
              ({seats?.length ?? 0})
            </span>
          </h2>
          <Link href={`/admin/events/${id}/seats/new`}>
            <Button variant="secondary" size="sm">
              {m.admin.adicionarAssentos}
            </Button>
          </Link>
        </div>

        {!seats || seats.length === 0 ? (
          <p className="text-sm font-body text-on-surface/40 py-4 text-center">
            {m.admin.nenhumAssentoCadastrado}
          </p>
        ) : (
          <div className="border border-outline-variant rounded-sm overflow-hidden">
            <table className="w-full text-sm font-body">
              <thead className="bg-surface-low border-b border-outline-variant">
                <tr>
                  <th className="text-left px-4 py-2.5 font-display font-semibold text-xs uppercase tracking-tight text-on-surface/50">
                    {m.admin.secao}
                  </th>
                  <th className="text-left px-4 py-2.5 font-display font-semibold text-xs uppercase tracking-tight text-on-surface/50">
                    {m.admin.fileira}
                  </th>
                  <th className="text-left px-4 py-2.5 font-display font-semibold text-xs uppercase tracking-tight text-on-surface/50">
                    {m.admin.numero}
                  </th>
                  <th className="text-right px-4 py-2.5 font-display font-semibold text-xs uppercase tracking-tight text-on-surface/50">
                    {m.admin.preco}
                  </th>
                  <th className="text-right px-4 py-2.5 font-display font-semibold text-xs uppercase tracking-tight text-on-surface/50">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {seats.slice(0, 50).map((seat, idx) => (
                  <tr
                    key={seat.id}
                    className={[
                      "hover:bg-surface-low transition-colors duration-100",
                      idx !== Math.min(seats.length, 50) - 1
                        ? "border-b border-outline-variant"
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <td className="px-4 py-2.5 text-on-surface">{seat.section}</td>
                    <td className="px-4 py-2.5 text-on-surface/60">{seat.row}</td>
                    <td className="px-4 py-2.5 text-on-surface/60">{seat.number}</td>
                    <td className="px-4 py-2.5 text-right text-on-surface/60">
                      R$ {(seat.priceCents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="text-xs font-display font-semibold text-on-surface/50">
                        {seat.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {seats.length > 50 && (
              <p className="text-xs text-center font-body text-on-surface/30 py-3 border-t border-outline-variant">
                {m.admin.exibindo50De} {seats.length} assentos
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
