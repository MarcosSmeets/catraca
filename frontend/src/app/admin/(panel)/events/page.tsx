"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminPublishEvent, useAdminEvents } from "@/lib/admin-api";
import { Pagination } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { SPORTS, getSportKey } from "@/lib/sports";
import type { EventStatus } from "@/lib/mock-data";

const STATUS_OPTIONS: Array<{ value: EventStatus | ""; label: string }> = [
  { value: "", label: "Todos os status" },
  { value: "DRAFT", label: "Rascunho" },
  { value: "ON_SALE", label: "À venda" },
  { value: "SOLD_OUT", label: "Esgotado" },
  { value: "CANCELLED", label: "Cancelado" },
  { value: "EXPIRED", label: "Expirado" },
];

const PAGE_SIZE = 10;

export default function AdminEventsPage() {
  const qc = useQueryClient();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<EventStatus | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useAdminEvents({
    q: query || undefined,
    status: status || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const { data: totalAll } = useAdminEvents({ limit: 1 });
  const { data: totalOnSale } = useAdminEvents({ status: "ON_SALE", limit: 1 });
  const { data: totalSoldOut } = useAdminEvents({ status: "SOLD_OUT", limit: 1 });
  const { data: totalDraft } = useAdminEvents({ status: "DRAFT", limit: 1 });

  const events = data?.events ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    if (isLoading) return;
    if (total === 0) {
      if (page > 1) setPage(1);
      return;
    }
    const totalPages = Math.ceil(total / PAGE_SIZE);
    if (page > totalPages) setPage(totalPages);
  }, [isLoading, total, page]);

  const publishMutation = useMutation({
    mutationFn: adminPublishEvent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-events"] }),
  });

  function clearFilters() {
    setQuery("");
    setStatus("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  }

  const hasFilters = !!(query || status || dateFrom || dateTo);

  const counters = useMemo(
    () => [
      { label: "Total", value: totalAll?.total ?? 0, color: "var(--fg-0)" },
      { label: "À venda", value: totalOnSale?.total ?? 0, color: "var(--success)" },
      { label: "Esgotados", value: totalSoldOut?.total ?? 0, color: "var(--danger)" },
      { label: "Rascunho", value: totalDraft?.total ?? 0, color: "var(--fg-2)" },
    ],
    [totalAll, totalOnSale, totalSoldOut, totalDraft],
  );

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">Catálogo</p>
          <h1 className="admin-page-header__title">Eventos</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            Gerenciar eventos, seções e assentos.
          </p>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Link href="/admin/events/new" className="btn btn-primary">
            <Icon.plus size={14} /> Novo evento
          </Link>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 12,
          marginBottom: 20,
        }}
      >
        {counters.map((c) => (
          <div
            key={c.label}
            className="card"
            style={{ padding: 16, display: "flex", alignItems: "center", gap: 14 }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: "var(--bg-3)",
                color: c.color,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Icon.calendar size={18} />
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 9 }}>
                {c.label}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 24,
                  letterSpacing: "0.02em",
                  marginTop: 2,
                  color: c.color,
                }}
              >
                {String(c.value).padStart(2, "0")}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 20,
          display: "grid",
          gridTemplateColumns: "1fr 180px 180px 180px 120px",
          gap: 12,
          alignItems: "end",
        }}
      >
        <div>
          <label className="field-label">Busca</label>
          <div style={{ position: "relative" }}>
            <Icon.search
              size={15}
              style={{ position: "absolute", left: 13, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
            />
            <input
              className="input"
              placeholder="Time, título, liga…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              style={{ paddingLeft: 38 }}
            />
          </div>
        </div>
        <div>
          <label className="field-label">Status</label>
          <select
            className="select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as EventStatus | "");
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">De</label>
          <input
            className="input"
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            style={{ fontFamily: "var(--font-mono)" }}
          />
        </div>
        <div>
          <label className="field-label">Até</label>
          <input
            className="input"
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            style={{ fontFamily: "var(--font-mono)" }}
          />
        </div>
        <button type="button" className="btn btn-secondary" onClick={clearFilters} disabled={!hasFilters}>
          Limpar
        </button>
      </div>

      {isError && (
        <p
          style={{
            color: "var(--danger)",
            background: "var(--danger-soft)",
            padding: "10px 14px",
            borderRadius: 8,
            fontSize: 13,
            margin: "0 0 16px",
          }}
        >
          Falha ao carregar eventos.
        </p>
      )}

      <div className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 220px 140px 220px",
            padding: "12px 24px",
            borderBottom: "1px solid var(--line)",
            fontSize: 10,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--fg-2)",
            fontWeight: 600,
            background: "var(--bg-1)",
          }}
        >
          <div>Evento</div>
          <div>Data</div>
          <div>Status</div>
          <div style={{ textAlign: "right" }}>Ações</div>
        </div>

        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: 64,
                background: "var(--bg-1)",
                opacity: 0.6,
                borderBottom: "1px solid var(--line)",
              }}
            />
          ))}

        {!isLoading && events.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "var(--fg-3)", fontSize: 13 }}>
            {hasFilters ? "Nenhum evento encontrado com esses filtros." : "Nenhum evento cadastrado."}
          </div>
        )}

        {!isLoading &&
          events.map((ev, i) => {
            const sportKey = getSportKey(ev.sport);
            const sport = sportKey ? SPORTS[sportKey] : null;
            return (
              <div
                key={ev.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 220px 140px 220px",
                  padding: "18px 24px",
                  alignItems: "center",
                  borderBottom: i < events.length - 1 ? "1px solid var(--line)" : 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 4,
                      height: 40,
                      borderRadius: 2,
                      background: sport?.color ?? "var(--fg-3)",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ color: "var(--brand-magenta)", fontWeight: 600, fontSize: 14 }}>
                      {ev.homeTeam} × {ev.awayTeam}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--fg-2)",
                        marginTop: 2,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {ev.title}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13,
                    color: "var(--brand-magenta)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <Icon.calendar size={14} /> {formatDate(ev.startsAt)}
                </div>
                <div>
                  {ev.status === "ON_SALE" && <span className="badge badge-magenta-soft">À venda</span>}
                  {ev.status === "SOLD_OUT" && <span className="badge badge-danger">Esgotado</span>}
                  {ev.status === "DRAFT" && <span className="badge">Rascunho</span>}
                  {ev.status === "CANCELLED" && <span className="badge badge-warn">Cancelado</span>}
                  {ev.status === "EXPIRED" && <span className="badge">Expirado</span>}
                </div>
                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                  {ev.status === "DRAFT" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => publishMutation.mutate(ev.id)}
                      disabled={publishMutation.isPending}
                    >
                      Publicar
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--fg-2)" }}
                    aria-label="Compartilhar"
                  >
                    <Icon.share size={14} />
                  </button>
                  <Link href={`/admin/events/${ev.id}`} className="btn btn-secondary btn-sm">
                    Gerenciar
                  </Link>
                </div>
              </div>
            );
          })}
      </div>

      {total > PAGE_SIZE && (
        <div style={{ marginTop: 20 }}>
          <Pagination page={page} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
