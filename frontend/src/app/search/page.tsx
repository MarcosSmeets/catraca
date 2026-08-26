"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import EventCard from "@/components/features/EventCard";
import Pagination from "@/components/ui/Pagination";
import Icon from "@/components/ui/Icon";
import MiniCalendar from "@/components/ui/MiniCalendar";
import Modal from "@/components/ui/Modal";
import { EventCardSkeleton } from "@/components/ui/Skeleton";
import { SportType } from "@/lib/mock-data";
import { formatCurrencyLocale } from "@/lib/i18n";
import { useEvents, usePublicSports } from "@/lib/events-api";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { DEFAULT_PUBLIC_ORG_SLUG } from "@/lib/default-org-slug";
import { PUBLIC_CITY_FILTERS as CITIES, PUBLIC_LEAGUE_FILTERS, buildSportFilters } from "@/lib/public-discovery-filters";
import { SPORTS, getSportKey } from "@/lib/sports";

type SortOption = "date" | "price-asc" | "price-desc";

const PRICE_STEPS = [0, 2000, 5000, 10000, 20000, 50000];
const PAGE_SIZE = 6;

const SPORT_DEFAULT_LEAGUE: Record<string, string> = {
  basquete: "LBB",
  volei: "Superliga B",
};

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

function endOfMonthStr(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split("T")[0];
}

function SearchPageContent() {
  const { locale, m } = useTranslations();
  const searchParams = useSearchParams();
  // Sports come from the live catalog so a newly published sport is filterable
  // right away; the static list covers first paint and the offline case.
  const { data: catalogSports } = usePublicSports();
  const sportFilters = buildSportFilters(m, locale, catalogSports);
  const orgSlug = searchParams.get("org")?.trim() || DEFAULT_PUBLIC_ORG_SLUG;

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedSport, setSelectedSport] = useState<SportType | "">(
    (searchParams.get("sport") as SportType) ?? "",
  );
  const [selectedLeague, setSelectedLeague] = useState(() => {
    const leagueParam = searchParams.get("league");
    if (leagueParam) return leagueParam;
    const sportParam = searchParams.get("sport") as SportType;
    return SPORT_DEFAULT_LEAGUE[sportParam] ?? "";
  });
  const [selectedCity, setSelectedCity] = useState(searchParams.get("city") ?? "");
  const [sort, setSort] = useState<SortOption>("date");
  const [page, setPage] = useState(1);
  const [dateFrom, setDateFrom] = useState(todayStr);
  const [dateTo, setDateTo] = useState(endOfMonthStr);
  const [minPrice, setMinPrice] = useState(PRICE_STEPS[0]);
  const [maxPrice, setMaxPrice] = useState(PRICE_STEPS[PRICE_STEPS.length - 1]);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);

  const moreFiltersActiveCount =
    (selectedLeague ? 1 : 0) +
    (selectedCity ? 1 : 0) +
    (minPrice > PRICE_STEPS[0] || maxPrice < PRICE_STEPS[PRICE_STEPS.length - 1] ? 1 : 0);

  const { data, isLoading } = useEvents(orgSlug, {
    q: query || undefined,
    sport: selectedSport || undefined,
    league: selectedLeague || undefined,
    city: selectedCity || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    minPrice: minPrice > 0 ? minPrice : undefined,
    maxPrice: maxPrice < PRICE_STEPS[PRICE_STEPS.length - 1] ? maxPrice : undefined,
    sort,
    page,
    limit: PAGE_SIZE,
  });

  const events = data?.events ?? [];
  const totalCount = data?.total ?? 0;

  function onChange<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setPage(1);
    };
  }

  function handleSportChange(sport: SportType | "") {
    setSelectedSport(sport);
    setSelectedLeague(SPORT_DEFAULT_LEAGUE[sport as SportType] ?? "");
    setPage(1);
  }

  function clearAll() {
    setQuery("");
    setSelectedSport("");
    setSelectedLeague("");
    setSelectedCity("");
    setDateFrom(todayStr());
    setDateTo(endOfMonthStr());
    setMinPrice(PRICE_STEPS[0]);
    setMaxPrice(PRICE_STEPS[PRICE_STEPS.length - 1]);
    setPage(1);
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px 96px" }}>
        <div className="t-eyebrow">Marketplace</div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            margin: "10px 0 8px",
            letterSpacing: "0.02em",
            fontWeight: 500,
            lineHeight: 0.95,
          }}
        >
          {m.discovery.exploreTitle}
        </h1>
        <p
          style={{
            color: "var(--fg-1)",
            fontSize: 15,
            maxWidth: 520,
            margin: 0,
          }}
        >
          {m.discovery.exploreIntro}
        </p>

        {/* ── Mobile filter bar (chips + Mais filtros) ──────────── */}
        <div className="md:hidden" style={{ marginTop: 28, display: "grid", gap: 14 }}>
          <div style={{ position: "relative" }}>
            <Icon.search
              size={16}
              style={{
                position: "absolute",
                left: 14,
                top: 14,
                color: "var(--fg-2)",
                pointerEvents: "none",
              }}
            />
            <input
              className="input"
              placeholder={m.ui.timeCidadeTorneio}
              value={query}
              onChange={(e) => onChange(setQuery)(e.target.value)}
              style={{ paddingLeft: 40 }}
            />
          </div>

          <div className="chip-strip">
            {sportFilters.map((opt) => {
              const active = selectedSport === opt.value;
              const key = opt.value ? getSportKey(opt.value) : null;
              const meta = key ? SPORTS[key] : null;
              return (
                <button
                  key={opt.value || "all"}
                  onClick={() => handleSportChange(opt.value)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 14px",
                    background: active ? "var(--bg-3)" : "transparent",
                    border: `1px solid ${active ? "var(--line-strong)" : "var(--line)"}`,
                    borderRadius: 999,
                    color: "var(--fg-0)",
                    fontSize: 13,
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: meta?.color ?? "var(--fg-2)",
                    }}
                  />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMoreFiltersOpen(true)}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, justifySelf: "start" }}
          >
            <Icon.filter size={14} />
            {m.ui.maisFiltros}
            {moreFiltersActiveCount > 0 ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 18,
                  height: 18,
                  padding: "0 6px",
                  borderRadius: 999,
                  background: "var(--brand-magenta)",
                  color: "var(--fg-0)",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {moreFiltersActiveCount}
              </span>
            ) : null}
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gap: 48,
            marginTop: 48,
          }}
          className="explorar-grid"
        >
          {/* ── Filters (desktop sidebar) ─────────────────────────── */}
          <aside className="hidden md:block">
            <div style={{ display: "grid", gap: 22 }}>
              <div>
                <label className="field-label">{m.ui.busca}</label>
                <div style={{ position: "relative" }}>
                  <Icon.search
                    size={16}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: 14,
                      color: "var(--fg-2)",
                      pointerEvents: "none",
                    }}
                  />
                  <input
                    className="input"
                    placeholder={m.ui.timeCidadeTorneio}
                    value={query}
                    onChange={(e) => onChange(setQuery)(e.target.value)}
                    style={{ paddingLeft: 40 }}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">{m.sports.sport}</label>
                <div style={{ display: "grid", gap: 6 }}>
                  {sportFilters.map((opt) => {
                    const active = selectedSport === opt.value;
                    const key = opt.value ? getSportKey(opt.value) : null;
                    const meta = key ? SPORTS[key] : null;
                    return (
                      <button
                        key={opt.value || "all"}
                        onClick={() => handleSportChange(opt.value)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 14px",
                          background: active ? "var(--bg-3)" : "transparent",
                          border: `1px solid ${active ? "var(--line-strong)" : "var(--line)"}`,
                          borderRadius: 10,
                          color: "var(--fg-0)",
                          fontSize: 13,
                          fontWeight: active ? 600 : 500,
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: meta?.color ?? "var(--fg-2)",
                            }}
                          />
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="field-label">{m.ui.ligaCampeonato}</label>
                <select
                  className="select"
                  value={selectedLeague}
                  onChange={(e) => onChange(setSelectedLeague)(e.target.value)}
                >
                  {PUBLIC_LEAGUE_FILTERS.map((l) => (
                    <option key={l || "all"} value={l}>
                      {l || m.sports.allLeagues}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">{m.ui.cidade}</label>
                <select
                  className="select"
                  value={selectedCity}
                  onChange={(e) => onChange(setSelectedCity)(e.target.value)}
                >
                  {CITIES.map((c) => (
                    <option key={c || "all"} value={c}>
                      {c || m.discovery.anyCity}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">{m.discovery.period}</label>
                <MiniCalendar
                  dateFrom={dateFrom}
                  dateTo={dateTo}
                  onChangeFrom={(d) => onChange(setDateFrom)(d)}
                  onChangeTo={(d) => onChange(setDateTo)(d)}
                />
              </div>

              <div>
                <label className="field-label">{m.discovery.priceRange}</label>
                <div style={{ display: "grid", gap: 10 }}>
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "var(--fg-2)",
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.06em",
                        marginBottom: 4,
                      }}
                    >
                      {m.discovery.minimumLabel} {formatCurrencyLocale(minPrice, locale)}
                    </div>
                    <input
                      type="range"
                      min={PRICE_STEPS[0]}
                      max={PRICE_STEPS[PRICE_STEPS.length - 1]}
                      step={1000}
                      value={minPrice}
                      onChange={(e) =>
                        onChange(setMinPrice)(
                          Math.min(Number(e.target.value), maxPrice - 1000),
                        )
                      }
                      style={{ width: "100%", accentColor: "var(--brand-magenta)" }}
                    />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "var(--fg-2)",
                        fontFamily: "var(--font-mono)",
                        letterSpacing: "0.06em",
                        marginBottom: 4,
                      }}
                    >
                      {m.discovery.maximumLabel} {formatCurrencyLocale(maxPrice, locale)}
                    </div>
                    <input
                      type="range"
                      min={PRICE_STEPS[0]}
                      max={PRICE_STEPS[PRICE_STEPS.length - 1]}
                      step={1000}
                      value={maxPrice}
                      onChange={(e) =>
                        onChange(setMaxPrice)(
                          Math.max(Number(e.target.value), minPrice + 1000),
                        )
                      }
                      style={{ width: "100%", accentColor: "var(--brand-magenta)" }}
                    />
                  </div>
                </div>
              </div>

              <button className="btn btn-secondary btn-sm" onClick={clearAll}>
                {m.ui.limparFiltros}
              </button>
            </div>
          </aside>

          {/* ── Results ──────────────────────────────────────────── */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 24,
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div
                className="t-mono"
                style={{ color: "var(--fg-1)", fontSize: 13 }}
              >
                {totalCount} evento{totalCount !== 1 ? "s" : ""} encontrado
                {totalCount !== 1 ? "s" : ""}
              </div>
              <div
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span className="t-eyebrow">{m.discovery.sortBy}</span>
                <select
                  className="select"
                  style={{ width: "auto", height: 36, fontSize: 13 }}
                  value={sort}
                  onChange={(e) => onChange(setSort)(e.target.value as SortOption)}
                >
                  <option value="date">{m.discovery.sortDateShort}</option>
                  <option value="price-asc">{m.discovery.sortPriceLow}</option>
                  <option value="price-desc">{m.discovery.sortPriceHigh}</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: 20,
                }}
              >
                {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <EventCardSkeleton key={i} />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div
                style={{
                  padding: 64,
                  textAlign: "center",
                  color: "var(--fg-2)",
                  background: "var(--bg-1)",
                  borderRadius: 16,
                  border: "1px dashed var(--line)",
                }}
              >
                {m.discovery.noEventsForFilters}
                <div style={{ marginTop: 16 }}>
                  <Link
                    href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
                    className="btn btn-secondary btn-sm"
                    style={{ textDecoration: "none" }}
                  >
                    {m.ui.limparFiltros}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: 20,
                  }}
                >
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} orgSlug={orgSlug} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  total={totalCount}
                  limit={PAGE_SIZE}
                  onPageChange={(p) => {
                    setPage(p);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={moreFiltersOpen}
        onClose={() => setMoreFiltersOpen(false)}
        title={m.ui.maisFiltros}
        size="md"
      >
        <div style={{ display: "grid", gap: 22 }}>
          <div>
            <label className="field-label">{m.ui.ligaCampeonato}</label>
            <select
              className="select"
              value={selectedLeague}
              onChange={(e) => onChange(setSelectedLeague)(e.target.value)}
            >
              {PUBLIC_LEAGUE_FILTERS.map((l) => (
                <option key={l || "all"} value={l}>
                  {l || m.sports.allLeagues}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">{m.ui.cidade}</label>
            <select
              className="select"
              value={selectedCity}
              onChange={(e) => onChange(setSelectedCity)(e.target.value)}
            >
              {CITIES.map((c) => (
                <option key={c || "all"} value={c}>
                  {c || m.discovery.anyCity}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label">{m.discovery.period}</label>
            <MiniCalendar
              dateFrom={dateFrom}
              dateTo={dateTo}
              onChangeFrom={(d) => onChange(setDateFrom)(d)}
              onChangeTo={(d) => onChange(setDateTo)(d)}
            />
          </div>

          <div>
            <label className="field-label">{m.discovery.priceRange}</label>
            <div style={{ display: "grid", gap: 10 }}>
              <div>
                <div
                  style={{
                    fontSize: 10,
                    color: "var(--fg-2)",
                    fontFamily: "var(--font-mono)",
                    letterSpacing: "0.06em",
                    marginBottom: 4,
                  }}
                >
                  {m.discovery.minimumLabel} {formatCurrencyLocale(minPrice, locale)}
                </div>
                <input
                  type="range"
                  min={PRICE_STEPS[0]}
                  max={PRICE_STEPS[PRICE_STEPS.length - 1]}
                  step={1000}
                  value={minPrice}
                  onChange={(e) =>
                    onChange(setMinPrice)(
                      Math.min(Number(e.target.value), maxPrice - 1000),
                    )
                  }
                  style={{ width: "100%", accentColor: "var(--brand-magenta)" }}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 10,
                    color: "var(--fg-2)",
                    fontFamily: "var(--font-mono)",
                    letterSpacing: "0.06em",
                    marginBottom: 4,
                  }}
                >
                  {m.discovery.maximumLabel} {formatCurrencyLocale(maxPrice, locale)}
                </div>
                <input
                  type="range"
                  min={PRICE_STEPS[0]}
                  max={PRICE_STEPS[PRICE_STEPS.length - 1]}
                  step={1000}
                  value={maxPrice}
                  onChange={(e) =>
                    onChange(setMaxPrice)(
                      Math.max(Number(e.target.value), minPrice + 1000),
                    )
                  }
                  style={{ width: "100%", accentColor: "var(--brand-magenta)" }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearAll}
              style={{ flex: 1 }}
            >
              {m.ui.limpar}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setMoreFiltersOpen(false)}
              style={{ flex: 1 }}
            >
              {m.ui.aplicar}
            </button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <MainLayout>
          <div style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: 20,
              }}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </MainLayout>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
