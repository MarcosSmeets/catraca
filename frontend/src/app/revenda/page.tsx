"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { formatCurrencyLocale, formatDateLocale, plural } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { type ResaleSort, useResaleListingsMarketplacePage } from "@/lib/resale-api";
import { usePublicSports } from "@/lib/events-api";
import { buildSportFilters } from "@/lib/public-discovery-filters";
import styles from "./resale.module.css";

const cents = (value: string) => {
  const n = Number(value.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : undefined;
};

export default function RevendaMarketplacePage() {
  const { locale, m } = useTranslations();
  // Same catalog-backed list the event search uses, so both filters offer the
  // same sports instead of a hand-maintained subset.
  const { data: catalogSports } = usePublicSports();
  const sportFilters = buildSportFilters(m, locale, catalogSports);
  const sorts: Array<[ResaleSort, string]> = [
    ["soonest", m.resale.sortSoonest],
    ["price_asc", m.resale.sortPriceAsc],
    ["price_desc", m.resale.sortPriceDesc],
    ["newest", m.resale.sortNewest],
  ];
  const router = useRouter(), pathname = usePathname(), sp = useSearchParams();
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const sort = (sp.get("sort") as ResaleSort) || "soonest";
  const params = { q: sp.get("q") || undefined, sport: sp.get("sport") || undefined, section: sp.get("section") || undefined, minPriceCents: cents(sp.get("min") || ""), maxPriceCents: cents(sp.get("max") || ""), sort, page, limit: 12 };
  const { data, isLoading, isFetching, isError, refetch } = useResaleListingsMarketplacePage(params);
  const [form, setForm] = useState({ q: sp.get("q") || "", sport: sp.get("sport") || "", section: sp.get("section") || "", min: sp.get("min") || "", max: sp.get("max") || "", sort });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceError, setPriceError] = useState("");
  const activeFilterCount = [sp.get("q"), sp.get("sport"), sp.get("section"), sp.get("min"), sp.get("max"), sp.get("sort") && sp.get("sort") !== "soonest"].filter(Boolean).length;
  const hasFilters = activeFilterCount > 0;
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.pageSize ?? 12)));

  function navigate(next: Record<string, string | number | undefined>) {
    const q = new URLSearchParams(sp.toString());
    Object.entries(next).forEach(([k, v]) => (v === undefined || v === "" ? q.delete(k) : q.set(k, String(v))));
    router.push(`${pathname}?${q.toString()}`);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const min = cents(form.min), max = cents(form.max);
    if ((form.min && min === undefined) || (form.max && max === undefined)) {
      setPriceError(m.resale.priceInvalid);
      return;
    }
    if (min != null && max != null && max < min) {
      setPriceError(m.resale.priceRangeInvalid);
      return;
    }
    setPriceError("");
    navigate({ ...form, page: 1 });
    setFiltersOpen(false);
  }

  function clear() {
    setForm({ q: "", sport: "", section: "", min: "", max: "", sort: "soonest" });
    setPriceError("");
    router.push(pathname);
  }

  return <MainLayout><div className={styles.page}>
    <header className={styles.header}><div><h1>{m.resale.title}</h1><p>{m.resale.intro}</p></div><Link href="/tickets" className="btn btn-primary">{m.resale.sellMyTicket}</Link></header>
    <div className={styles.inventory}><div className={styles.resultsMeta} aria-live="polite"><strong>{data ? plural(m.resale.available, data.total) : m.resale.inventoryLoading}</strong>{isFetching && !isLoading && <span>{m.resale.updating}</span>}</div><button className={`btn btn-outline ${styles.filtersToggle}`} type="button" aria-expanded={filtersOpen} aria-controls="resale-filters" onClick={() => setFiltersOpen(v => !v)}><Icon.filter size={16} aria-hidden="true" />{m.common.filters}{activeFilterCount > 0 && <span className={styles.filterCount}>{activeFilterCount}</span>}</button></div>
    <form id="resale-filters" className={`${styles.filters} ${filtersOpen ? styles.filtersOpen : ""}`} onSubmit={submit} aria-label={m.resale.filtersFormLabel}>
      <label className={styles.search}><span>{m.resale.searchLabel}</span><div><Icon.search size={17} aria-hidden="true" /><input value={form.q} onChange={e => setForm({ ...form, q: e.target.value })} placeholder={m.resale.searchPlaceholder} /></div></label>
      <label><span>{m.sports.sport}</span><select value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })}>{sportFilters.map(opt => <option key={opt.value || "all"} value={opt.value}>{opt.label}</option>)}</select></label>
      <label><span>{m.resale.sectionLabel}</span><input value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} placeholder={m.resale.sectionPlaceholder} /></label>
      <label><span>{m.resale.minPrice}</span><input inputMode="decimal" aria-invalid={!!priceError} aria-describedby={priceError ? "price-help resale-price-error" : "price-help"} value={form.min} onChange={e => setForm({ ...form, min: e.target.value })} placeholder={m.resale.minPricePlaceholder} /></label>
      <label><span>{m.resale.maxPrice}</span><input inputMode="decimal" aria-invalid={!!priceError} aria-describedby={priceError ? "price-help resale-price-error" : "price-help"} value={form.max} onChange={e => setForm({ ...form, max: e.target.value })} placeholder={m.resale.maxPricePlaceholder} /></label>
      <label><span>{m.resale.sortLabel}</span><select value={form.sort} onChange={e => setForm({ ...form, sort: e.target.value as ResaleSort })}>{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <p id="price-help" className={styles.help}>{m.resale.priceHelp}</p>{priceError && <p id="resale-price-error" className={styles.formError} role="alert">{priceError}</p>}<div className={styles.filterActions}><button className="btn btn-primary" type="submit">{m.resale.applyFilters}</button><button className="btn btn-ghost" type="button" onClick={clear}>{m.common.clear}</button></div>
    </form>
    {isLoading && <div className={styles.loading} role="status" aria-busy="true"><span>{m.resale.loadingListings}</span><div className={styles.grid}>{Array.from({ length: 6 }).map((_, i) => <div className={styles.skeleton} aria-hidden="true" key={i} />)}</div></div>}
    {isError && <div className={styles.state} role="alert"><Icon.shield size={30} /><h2>{m.resale.errorTitle}</h2><p>{m.resale.errorBody}</p><button className="btn btn-outline" onClick={() => void refetch()}>{m.common.retry}</button></div>}
    {!isLoading && !isError && data?.items.length === 0 && (hasFilters
      ? <div className={styles.state} role="status"><Icon.ticket size={32} aria-hidden="true" /><h2>{m.resale.emptyFilteredTitle}</h2><p>{m.resale.emptyFilteredBody}</p><button className="btn btn-primary" onClick={clear}>{m.resale.clearFilters}</button></div>
      : <div className={`${styles.state} ${styles.globalEmpty}`} role="status"><div><Icon.ticket size={32} aria-hidden="true" /><h2>{m.resale.emptyTitle}</h2><p>{m.resale.emptyBody}</p></div><Link href="/search" className="btn btn-primary">{m.resale.exploreEvents}</Link></div>)}
    {!isLoading && !isError && data && data.items.length > 0 && <><section className={styles.grid} aria-label={m.resale.listingsLabel}>{data.items.map(l => <article className={styles.card} key={l.id}><div className={styles.verified}><Icon.shield size={13} />{m.resale.verifiedBadge}</div><h2>{l.homeTeam} <span>vs</span> {l.awayTeam}</h2><p className={styles.date}><Icon.calendar size={14} />{formatDateLocale(l.eventStartsAt, locale)}</p><dl><div><dt>{m.tickets.section}</dt><dd>{l.section || m.tickets.generalAdmission}</dd></div><div><dt>{m.tickets.row}</dt><dd>{l.row || "—"}</dd></div><div><dt>{m.tickets.seat}</dt><dd>{l.number || "—"}</dd></div></dl><div className={styles.cardFooter}><div><small>{m.resale.finalPrice}</small><strong>{formatCurrencyLocale(l.priceCents, locale)}</strong></div><Link className="btn btn-primary" href={`/checkout/resale/${encodeURIComponent(l.id)}`}>{m.resale.buy}</Link></div><Link className={styles.eventLink} href={`/e/${encodeURIComponent(l.organizationSlug)}/events/${encodeURIComponent(l.eventId)}`}>{m.resale.viewEvent} <Icon.arrow size={13} /></Link></article>)}</section><nav className={styles.pagination} aria-label={m.resale.paginationLabel}><button className="btn btn-outline" disabled={page <= 1} onClick={() => navigate({ page: page - 1 })}>{m.common.previous}</button><span>{m.common.page} {page} {m.common.of} {totalPages}</span><button className="btn btn-outline" disabled={page >= totalPages} onClick={() => navigate({ page: page + 1 })}>{m.common.next}</button></nav></>}
    <section className={styles.guarantees} aria-label={m.resale.guaranteesLabel}><div><Icon.shield size={23} aria-hidden="true" /><span><strong>{m.resale.guaranteeVerifiedTitle}</strong><small>{m.resale.guaranteeVerifiedBody}</small></span></div><div><Icon.qr size={23} aria-hidden="true" /><span><strong>{m.resale.guaranteeQrTitle}</strong><small>{m.resale.guaranteeQrBody}</small></span></div><div><Icon.user size={23} aria-hidden="true" /><span><strong>{m.resale.guaranteeSupportTitle}</strong><small>{m.resale.guaranteeSupportBody}</small></span></div></section>
  </div></MainLayout>;
}
