"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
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

import { Icon } from "@/components/ui/Icon";
import { SPORTS, getSportKey, type SportKey } from "@/lib/sports";
import { formatCurrencyLocale, sportLabelLocale } from "@/lib/i18n";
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
  const { locale, m } = useTranslations();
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
  // Renamed from `m`: the message catalog owns that name in this file.
  const dash: DashboardMetrics | undefined = metricsReady ? metrics : undefined;
  const fin = dash?.financial;
  const resaleRows =
    dash?.resale != null
      ? [
          { label: m.admin.anunciosAtivos, count: dash.resale.activeListings },
          { label: m.admin.cancelados, count: dash.resale.cancelledListings },
          { label: m.admin.vendidosAnuncio, count: dash.resale.soldListingsAll },
        ]
      : [];

  const sportTotals = new Map<SportKey, number>();
  for (const row of dash?.ticketSports ?? []) {
    const key = getSportKey(row.sport);
    if (key) sportTotals.set(key, (sportTotals.get(key) ?? 0) + row.ticketsCount);
  }
  const sportMax = Math.max(1, ...Array.from(sportTotals.values()));

  return (
    <div className="flex flex-col gap-10">
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">{m.admin.visaoGeral}</p>
          <h1 className="admin-page-header__title">{m.admin.dashboard}</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            {m.admin.visaoGeralDoPainelAdministrativo}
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
            {m.admin.ultimos30Dias}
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
            <Icon.filter size={14} /> {m.admin.filtros}
          </button>
        </div>
      </div>

      <div className="admin-kpi-row">
        <KpiCard label="Empresas" value={dash?.platform?.organizationCount ?? "—"} accent="magenta" />
        <KpiCard label={m.admin.usuarios} value={dash?.platform?.userCount ?? "—"} />
        <KpiCard label={m.admin.estadios} value={venues?.total ?? 0} href="/admin/venues" cta={m.admin.verEstadios} />
        <KpiCard label={m.admin.eventosTotais} value={events?.total ?? 0} href="/admin/events" cta={m.admin.verEventos} />
        <KpiCard label={m.admin.emRascunho} value={draftCount} href="/admin/events" cta={m.admin.gerenciar} />
        <KpiCard label={m.admin.aVenda2} value={onSaleCount} accent="success" trend="↗" href="/admin/events" cta={m.admin.verDetalhes} />
      </div>

      <div className="admin-quick-actions">
        <QuickActionCard
          title={m.admin.cadastrarEstadio}
          desc={m.admin.adicioneUmaNovaArenaCom}
          icon={Icon.pin}
          href="/admin/venues/new"
        />
        <QuickActionCard
          title={m.admin.criarNovoEvento}
          desc={m.admin.publiqueUmJogoConfigureIngressos}
          icon={Icon.calendar}
          href="/admin/events/new"
          featured
        />
      </div>

      {dash?.organizationsRevenue && dash.organizationsRevenue.length > 0 ? (
        <div className="flex flex-col gap-6">
          <SectionTitle>{m.admin.receitaPorEmpresa30Dias}</SectionTitle>
          <ChartCard
            title="Comparativo entre tenants"
            subtitle={m.admin.receitaDePedidosPagosUltimos}
            isLoading={metricsLoading}
            isEmpty={false}
            minHeight={200}
          >
            <OrgRevenueByTenantBar data={dash.organizationsRevenue} />
          </ChartCard>
        </div>
      ) : null}

      <div className="flex flex-col gap-6">
        <SectionTitle>{m.admin.financeiro}</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label={m.admin.receitaTotal}
            value={fin ? formatCurrencyLocale(fin.revenueAllCents, locale) : undefined}
            subtitle={m.admin.pedidosPagosHistorico}
          />
          <StatCard
            label={m.admin.receita30Dias}
            value={fin ? formatCurrencyLocale(fin.revenue30dCents, locale) : undefined}
          />
          <StatCard
            label={m.admin.ticketMedio}
            value={fin ? formatCurrencyLocale(fin.avgTicketAllCents, locale) : undefined}
            subtitle={m.admin.precoBaseMedioPorIngresso}
          />
          <StatCard
            label={m.admin.taxaDeServico30Dias}
            value={fin ? formatCurrencyLocale(fin.serviceFees30dCents, locale) : undefined}
            subtitle={m.admin.k8SobreCadaVenda}
          />
        </div>
        <ChartCard
          title={m.admin.receitaDiaria}
          subtitle={m.admin.pedidosPagosUltimos30Dias}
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
          {dash ? <RevenueLineChart data={dash.dailyRevenue} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>{m.admin.revenda}</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label={m.admin.receitaRevenda30Dias}
            value={dash?.resale ? formatCurrencyLocale(dash.resale.resaleRevenue30dCents, locale) : undefined}
            subtitle={m.admin.pedidosResalePagos}
          />
          <StatCard label={m.admin.pedidosRevendaPagos30Dias} value={dash?.resale?.resalePaidOrders30d} />
          <StatCard
            label={m.admin.receitaRevendaTotal}
            value={dash?.resale ? formatCurrencyLocale(dash.resale.resaleRevenueAllCents, locale) : undefined}
          />
          <StatCard label={m.admin.pedidosRevendaPagosTotal} value={dash?.resale?.resalePaidOrdersAll} />
        </div>
        <ChartCard
          title={m.admin.listagensDeRevenda}
          subtitle={m.admin.contagemPorStatusDoAnuncio}
          isLoading={metricsLoading}
          isEmpty={!dash}
          minHeight={240}
        >
          {dash ? <ResaleListingsBar data={resaleRows} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>{m.admin.ingressos}</SectionTitle>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard
            title={m.admin.vendidosPorSetor}
            subtitle={m.admin.top10PedidosPagos}
            isLoading={metricsLoading}
            isEmpty={!dash?.ticketSections.length}
          >
            {dash && dash.ticketSections.length > 0 ? <TicketsBySectionBar data={dash.ticketSections} /> : null}
          </ChartCard>
          <ChartCard title={m.admin.statusDosIngressos} isLoading={metricsLoading} isEmpty={!dash}>
            {dash ? <TicketStatusDonut data={mergeTicketStatuses(dash.ticketStatuses)} /> : null}
          </ChartCard>
        </div>
        <div className="card" style={{ padding: 24 }}>
          <p className="t-eyebrow">{m.admin.distribuicao}</p>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              marginTop: 4,
            }}
          >
            {m.admin.porEsporte}
          </div>
          <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 4 }}>{m.admin.pedidosPagos}</div>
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
                    {sportLabelLocale(k, locale)}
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
        <SectionTitle>{m.admin.topEventos}</SectionTitle>
        <ChartCard
          title={m.admin.porIngressosVendidosPagos}
          subtitle="Top 5"
          isLoading={metricsLoading}
          isEmpty={false}
        >
          {dash ? <TopEventsTable data={dash.topEvents} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>{m.admin.estadios}</SectionTitle>
        <ChartCard
          title={m.admin.ocupacaoEReceita}
          subtitle={m.admin.capacidadeEventosAtivosEIngressos}
          isLoading={metricsLoading}
          isEmpty={!dash?.stadiums.length}
          minHeight={200}
        >
          {dash && dash.stadiums.length > 0 ? <StadiumOccupancyTable data={dash.stadiums} /> : null}
        </ChartCard>
      </div>

      <div className="flex flex-col gap-6">
        <SectionTitle>{m.admin.pedidos}</SectionTitle>
        <ChartCard
          title={m.admin.pedidosPorStatus}
          subtitle={m.admin.volumeEValorToggle30}
          isLoading={metricsLoading}
          isEmpty={!dash}
          minHeight={320}
        >
          {dash ? <OrderStatusDonut data={mergeOrderStatuses(dash.orderStatuses)} /> : null}
        </ChartCard>
      </div>
    </div>
  );
}
