"use client";

import { formatCurrencyLocale, formatDateOnlyLocale, sportLabelLocale, type Locale } from "@/lib/i18n";
import { eventHeadline } from "@/lib/event-format";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useOrders } from "@/lib/orders-api";
import { useTickets } from "@/lib/tickets-api";

import { SPORTS, getSportKey, type SportKey } from "@/lib/sports";
import type { Ticket, Order } from "@/lib/mock-data";

interface Row {
  id: string;
  date: string;
  event: string;
  league: string;
  sport: SportKey | null;
  setor: string;
  fileira: string;
  assento: string;
  total: number;
  status: Order["status"];
}

function buildRows(orders: Order[], tickets: Ticket[], locale: Locale): Row[] {
  const ticketsByOrder = new Map<string, Ticket[]>();
  for (const t of tickets) {
    const arr = ticketsByOrder.get(t.orderId) ?? [];
    arr.push(t);
    ticketsByOrder.set(t.orderId, arr);
  }
  return orders.map((o) => {
    const ts = ticketsByOrder.get(o.id) ?? [];
    const first = ts[0];
    return {
      id: o.id,
      date: formatDateOnlyLocale(o.createdAt, locale),
      event: first?.event ? eventHeadline(first.event, "×") : "—",
      league: first?.event?.league ?? "—",
      sport: getSportKey(first?.event?.sport),
      setor: first?.seat?.section ?? "—",
      fileira: first?.seat?.row ?? "—",
      assento: first?.seat?.number ?? "—",
      total: o.totalCents,
      status: o.status,
    };
  });
}

const STATUS_FILTERS: Record<string, Order["status"][] | null> = {
  todos: null,
  PAID: ["PAID"],
  USED: ["USED" as Order["status"]],
  REFUNDED: ["REFUNDED"],
};

const SPORT_FILTERS: Record<string, SportKey[] | null> = {
  todos: null,
  futebol: ["futebol"],
  basquete: ["basquete"],
  volei: ["volei"],
  futsal: ["futsal"],
};

export function PerfilPedidos() {
  const { locale, m } = useTranslations();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const { data: tickets = [], isLoading: ticketsLoading } = useTickets();
  const [search, setSearch] = useState("");
  const [statusKey, setStatusKey] = useState<keyof typeof STATUS_FILTERS>("todos");
  const [sportKey, setSportKey] = useState<keyof typeof SPORT_FILTERS>("todos");

  const rows = useMemo(() => buildRows(orders, tickets, locale), [orders, tickets, locale]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !r.event.toLowerCase().includes(q) &&
          !r.id.toLowerCase().includes(q) &&
          !r.setor.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      const sf = STATUS_FILTERS[statusKey];
      if (sf && !sf.includes(r.status)) return false;
      const spf = SPORT_FILTERS[sportKey];
      if (spf && !(r.sport && spf.includes(r.sport))) return false;
      return true;
    });
  }, [rows, search, statusKey, sportKey]);

  const total = filtered.reduce((sum, r) => sum + r.total, 0);
  const loading = ordersLoading || ticketsLoading;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 24,
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 240 }}>
          <Icon.search
            size={16}
            style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
          />
          <input
            className="input"
            placeholder={m.account.searchOrders}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </div>
        <select
          className="select"
          value={statusKey}
          onChange={(e) => setStatusKey(e.target.value as keyof typeof STATUS_FILTERS)}
          style={{ width: "auto", minWidth: 160 }}
        >
          <option value="todos">Todos os status</option>
          <option value="PAID">{m.ui.pagos}</option>
          <option value="USED">Usados</option>
          <option value="REFUNDED">Reembolsados</option>
        </select>
        <select
          className="select"
          value={sportKey}
          onChange={(e) => setSportKey(e.target.value as keyof typeof SPORT_FILTERS)}
          style={{ width: "auto", minWidth: 180 }}
        >
          <option value="todos">{m.sports.allSports}</option>
          {(["futebol", "basquete", "volei", "futsal"] as const).map((slug) => (
            <option key={slug} value={slug}>
              {sportLabelLocale(slug, locale)}
            </option>
          ))}
        </select>
      </div>

      <div className="card perfil-pedidos__table">
        <div className="perfil-pedidos__head">
          <div>{m.tickets.order}</div>
          <div>{m.discovery.kindEvent}</div>
          <div>{m.tickets.seat}</div>
          <div>Status</div>
          <div>{m.tickets.value}</div>
          <div>{m.ui.data}</div>
          <div />
        </div>

        {loading && (
          <div style={{ padding: 40, textAlign: "center", color: "var(--fg-3)", fontSize: 13 }}>{m.ui.carregando}</div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "var(--fg-3)", fontSize: 13 }}>
            {m.account.noOrdersFound}
          </div>
        )}

        {!loading &&
          filtered.map((r) => {
            const sport = r.sport ? SPORTS[r.sport] : null;
            const SportIcon = sport ? Icon[sport.icon as keyof typeof Icon] ?? Icon.spark : Icon.spark;
            return (
              <Link
                key={r.id}
                href={`/orders/${r.id}`}
                className="perfil-pedidos__row"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: "var(--fg-0)",
                      fontWeight: 600,
                    }}
                  >
                    #{r.id.slice(0, 8).toUpperCase()}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: sport?.soft ?? "var(--bg-3)",
                      color: sport?.color ?? "var(--fg-2)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <SportIcon size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{r.event}</div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--fg-2)",
                        marginTop: 2,
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {r.league}
                    </div>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 13 }}>{r.setor}</div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--fg-2)",
                      fontFamily: "var(--font-mono)",
                      marginTop: 2,
                    }}
                  >
                    F {r.fileira} · A {r.assento}
                  </div>
                </div>
                <div>
                  {r.status === "PAID" && (
                    <span className="badge badge-success">
                      <Icon.check size={10} /> {m.ui.pago}
                    </span>
                  )}
                  {r.status === "PENDING" && <span className="badge">{m.ui.pendente}</span>}
                  {r.status === "FAILED" && <span className="badge badge-danger">Falhou</span>}
                  {r.status === "REFUNDED" && <span className="badge badge-warn">{m.ui.reembolsado}</span>}
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 18, letterSpacing: "0.02em" }}>
                  {formatCurrencyLocale(r.total, locale)}
                </div>
                <div style={{ fontSize: 12, color: "var(--fg-1)", fontFamily: "var(--font-mono)" }}>{r.date}</div>
                <div style={{ textAlign: "right" }}>
                  <button className="btn btn-ghost btn-sm" style={{ padding: "0 6px", height: 28 }} aria-label="Ver">
                    <Icon.chevron size={14} />
                  </button>
                </div>
              </Link>
            );
          })}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 20 }}>
        <div style={{ fontSize: 12, color: "var(--fg-2)", fontFamily: "var(--font-mono)" }}>
          {filtered.length} pedido{filtered.length === 1 ? "" : "s"} · {formatCurrencyLocale(total, locale)} total
        </div>
      </div>
    </div>
  );
}
