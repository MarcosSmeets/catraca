"use client";

import { useState } from "react";
import {
  useAdminVenues,
  useAdminEvents,
  useAdminMetrics,
  useAdminOrganizationsList,
  type DashboardMetrics,
  type OrderStatusMetric,
  type TicketStatusCount,
} from "@/lib/admin-api";
import { formatCurrency } from "@/lib/mock-data";
import { Icon } from "@/components/ui/Icon";
import { SPORTS, getSportKey, type SportKey } from "@/lib/sports";
import { KpiCard } from "@/components/admin/KpiCard";
import { QuickActionCard } from "@/components/admin/QuickActionCard";
import { SectionTitle } from "@/components/admin/SectionTitle";
import { ChartCard } from "@/components/admin/ChartCard";
import { StatCard } from "@/components/admin/StatCard";
import { RevenueLineChart } from "@/components/admin/charts/RevenueLineChart";
import { TicketsBySectionBar } from "@/components/admin/charts/TicketsBySectionBar";
import { TicketStatusDonut } from "@/components/admin/charts/TicketStatusDonut";
import { OrderStatusDonut } from "@/components/admin/charts/OrderStatusDonut";
import { StadiumOccupancyTable } from "@/components/admin/StadiumOccupancyTable";
import { TopEventsTable } from "@/components/admin/TopEventsTable";
import { OrgRevenueByTenantBar } from "@/components/admin/charts/OrgRevenueByTenantBar";
import { ResaleListingsBar } from "@/components/admin/charts/ResaleListingsBar";
import { useAdminAuthStore } from "@/store/admin-auth";

const TICKET_STATUSES: TicketStatusCount["status"][] = ["VALID", "USED", "CANCELLED"];

function mergeTicketStatuses(rows: TicketStatusCount[] | undefined): TicketStatusCount[] {
  const map = new Map((rows ?? []).map((r) => [r.status, r.count]));
  return TICKET_STATUSES.map((status) => ({ status, count: map.get(status) ?? 0 }));
}

const ORDER_STATUSES: OrderStatusMetric["status"][] = ["PENDING", "PAID", "FAILED", "REFUNDED"];

function mergeOrderStatuses(rows: OrderStatusMetric[] | undefined): OrderStatusMetric[] {
  const by = new Map((rows ?? []).map((r) => [r.status, r]));
  return ORDER_STATUSES.map((status) => {
    const r = by.get(status);
    return r ?? { status, countAll: 0, count30d: 0, amountAllCents: 0, amount30dCents: 0 };
  });
}

const PERIODS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "ytd", label: "YTD" },
];

export default function AdminDashboardPage() {
  const adminUser = useAdminAuthStore((s) => s.adminUser);
  const isPlatformAdmin = adminUser?.role === "platform_admin";
  const [metricsOrgId, setMetricsOrgId] = useState<string>("");
  const [period, setPeriod] = useState<string>("30d");
  const listOrgId = isPlatformAdmin && metricsOrgId ? metricsOrgId : undefined;

  const { data: orgDirectory } = useAdminOrganizationsList(isPlatformAdmin);

  const { data: venues } = useAdminVenues({ limit: 1, organizationId: listOrgId });
  const { data: events } = useAdminEvents({ limit: 1, organizationId: listOrgId });
  const { data: drafts } = useAdminEvents({ status: "DRAFT", limit: 1, organizationId: listOrgId });
  const { data: onSale } = useAdminEvents({ status: "ON_SALE", limit: 1, organizationId: listOrgId });
  const { data: metrics, isLoading: metricsLoading, isSuccess: metricsReady } = useAdminMetrics(
    isPlatformAdmin ? metricsOrgId : undefined,
  );

  const draftCount = drafts?.total ?? 0;
  const onSaleCount = onSale?.total ?? 0;
  const m: DashboardMetrics | undefined = metricsReady ? metrics : undefined;
  const fin = m?.financial;
  const resaleRows =
    m?.resale != null
      ? [
          { label: "Anúncios ativos", count: m.resale.activeListings },
          { label: "Cancelados", count: m.resale.cancelledListings },
          { label: "Vendidos (anúncio)", count: m.resale.soldListingsAll },
        ]
      : [];

  const sportTotals = new Map<SportKey, number>();
  for (const row of m?.ticketSports ?? []) {
    const key = getSportKey(row.sport);
    if (key) sportTotals.set(key, (sportTotals.get(key) ?? 0) + row.ticketsCount);
  }
  const sportMax = Math.max(1, ...Array.from(sportTotals.values()));

  return (
    <div className="flex flex-col gap-10">
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">Visão geral</p>
          <h1 className="admin-page-header__title">Dashboard</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            Visão geral do painel administrativo.
          </p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--fg-2)",
            }}
          >
            Últimos 30 dias
          </div>
          {isPlatformAdmin ? (
            <select
              className="select"
              value={metricsOrgId}
              onChange={(e) => setMetricsOrgId(e.target.value)}
              style={{ width: "auto", height: 38, fontSize: 13 }}
            >
              <option value="">Todas as empresas</option>
              {(orgDirectory?.items ?? []).map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          ) : null}
          <button type="button" className="btn btn-secondary btn-sm">
            <Icon.filter size={14} /> Filtros
          </button>
        </div>
      </div>

      <div className="admin-kpi-row">
        <KpiCard label="Empresas" value={m?.platform?.organizationCount ?? "—"} accent="magenta" />
        <KpiCard label="Usuários" value={m?.platform?.userCount ?? "—"} />
        <KpiCard label="Estádios" value={venues?.total ?? 0} href="/admin/venues" cta="Ver estádios" />
        <KpiCard label="Eventos totais" value={events?.total ?? 0} href="/admin/events" cta="Ver eventos" />
        <KpiCard label="Em rascunho" value={draftCount} href="/admin/events" cta="Gerenciar" />
        <KpiCard label="À venda" value={onSaleCount} accent="success" trend="↗" href="/admin/events" cta="Ver detalhes" />
      </div>

      <div className="admin-quick-actions">
        <QuickActionCard
          title="Cadastrar estádio"
          desc="Adicione uma nova arena com mapa de setores."
          icon={Icon.pin}
          href="/admin/venues/new"
        />
        <QuickActionCard
          title="Criar novo evento"
          desc="Publique um jogo, configure ingressos e abra vendas."
          icon={Icon.calendar}
          href="/admin/events/new"
          featured
        />
      </div>

      {m?.organizationsRevenue && m.organizationsRevenue.length > 0 ? (
        <div className="flex flex-col gap-6">
          <SectionTitle>Receita por empresa (30 dias)</SectionTitle>
          <ChartCard
            title="Comparativo entre tenants"
            subtitle="Receita de pedidos pagos — últimos 30 dias"
            isLoading={metricsLoading}
            isEmpty={false}
            minHeight={200}
          >
            <OrgRevenueByTenantBar data={m.organizationsRevenue} />
          </ChartCard>
        </div>
      ) : null}

      <div className="flex flex-col gap-6">
        <SectionTitle>Financeiro</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Receita total"
            value={fin ? formatCurrency(fin.revenueAllCents) : undefined}
            subtitle="Pedidos pagos (histórico)"
          />
          <StatCard
            label="Receita (30 dias)"
            value={fin ? formatCurrency(fin.revenue30dCents) : undefined}
          />
          <StatCard
            label="Ticket médio"
            value={fin ? formatCurrency(fin.avgTicketAllCents) : undefined}
            subtitle="Preço base médio por ingresso pago"
          />
          <StatCard
            label="Taxa de serviço (30 dias)"
            value={fin ? formatCurrency(fin.serviceFees30dCents) : undefined}
            subtitle="8% sobre cada venda"
          />
        </div>
        <ChartCard
          title="Receita diária"
          subtitle="Pedidos pagos — últimos 30 dias (fuso America/Sao_Paulo)"
          isLoading={metricsLoading}
          isEmpty={false}
          headerRight={
            <div style={{ display: "flex", gap: 6, padding: 4, background: "var(--bg-3)", borderRadius: 8 }}>
              {PERIODS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPeriod(p.key)}
                  style={{
                    height: 28,
                    padding: "0 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    background: period === p.key ? "var(--bg-0)" : "transparent",
                    color: period === p.key ? "var(--fg-0)" : "var(--fg-2)",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          }
        >
          {m ? <RevenueLineChart data={m.dailyRevenue} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>Revenda</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Receita revenda (30 dias)"
            value={m?.resale ? formatCurrency(m.resale.resaleRevenue30dCents) : undefined}
            subtitle="Pedidos resale pagos"
          />
          <StatCard label="Pedidos revenda pagos (30 dias)" value={m?.resale?.resalePaidOrders30d} />
          <StatCard
            label="Receita revenda (total)"
            value={m?.resale ? formatCurrency(m.resale.resaleRevenueAllCents) : undefined}
          />
          <StatCard label="Pedidos revenda pagos (total)" value={m?.resale?.resalePaidOrdersAll} />
        </div>
        <ChartCard
          title="Listagens de revenda"
          subtitle="Contagem por status do anúncio"
          isLoading={metricsLoading}
          isEmpty={!m}
          minHeight={240}
        >
          {m ? <ResaleListingsBar data={resaleRows} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>Ingressos</SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard
            title="Vendidos por setor"
            subtitle="Top 10 — pedidos pagos"
            isLoading={metricsLoading}
            isEmpty={!m?.ticketSections.length}
          >
            {m && m.ticketSections.length > 0 ? <TicketsBySectionBar data={m.ticketSections} /> : null}
          </ChartCard>
          <ChartCard title="Status dos ingressos" isLoading={metricsLoading} isEmpty={!m}>
            {m ? <TicketStatusDonut data={mergeTicketStatuses(m.ticketStatuses)} /> : null}
          </ChartCard>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <p className="t-eyebrow">Distribuição</p>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              marginTop: 4,
            }}
          >
            Por esporte
          </div>
          <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 4 }}>Pedidos pagos</div>
          <div className="admin-sport-bars" style={{ marginTop: 24 }}>
            {(["futebol", "basquete", "volei", "futsal"] as SportKey[]).map((k) => {
              const sp = SPORTS[k];
              const v = sportTotals.get(k) ?? 0;
              const pct = Math.max(2, Math.round((v / sportMax) * 100));
              return (
                <div key={k} className="admin-sport-bars__row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: sp.color,
                      }}
                    />
                    {sp.label}
                  </div>
                  <div className="admin-sport-bars__bar">
                    <div
                      style={{
                        width: `${v === 0 ? 2 : pct}%`,
                        height: "100%",
                        background: sp.color,
                        borderRadius: 4,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      color: "var(--fg-2)",
                      textAlign: "right",
                    }}
                  >
                    {v}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>Top eventos</SectionTitle>
        <ChartCard
          title="Por ingressos vendidos (pagos)"
          subtitle="Top 5"
          isLoading={metricsLoading}
          isEmpty={false}
        >
          {m ? <TopEventsTable data={m.topEvents} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>Estádios</SectionTitle>
        <ChartCard
          title="Ocupação e receita"
          subtitle="Capacidade, eventos ativos e ingressos pagos"
          isLoading={metricsLoading}
          isEmpty={!m?.stadiums.length}
          minHeight={200}
        >
          {m && m.stadiums.length > 0 ? <StadiumOccupancyTable data={m.stadiums} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>Pedidos</SectionTitle>
        <ChartCard
          title="Pedidos por status"
          subtitle="Volume e valor (toggle 30 dias / total)"
          isLoading={metricsLoading}
          isEmpty={!m}
          minHeight={320}
        >
          {m ? <OrderStatusDonut data={mergeOrderStatuses(m.orderStatuses)} /> : null}
        </ChartCard>
      </div>
    </div>
  );
}
