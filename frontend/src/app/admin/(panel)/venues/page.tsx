"use client";

import { formatNumberLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useAdminVenues, useAdminVenueStates } from "@/lib/admin-api";
import { Icon } from "@/components/ui/Icon";
import { Pagination } from "@/components/ui";

const PAGE_SIZE = 10;

export default function AdminVenuesPage() {
  const { locale, m } = useTranslations();
  const [query, setQuery] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);

  const { data: states } = useAdminVenueStates();

  const stateOptions = useMemo(
    () => [{ value: "", label: "Todas as UFs" }, ...(states ?? []).map((s) => ({ value: s, label: s }))],
    [states],
  );

  const { data, isLoading, isError } = useAdminVenues({
    q: query || undefined,
    state: state || undefined,
    city: city || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const venues = data?.venues ?? [];
  const total = data?.total ?? 0;
  const totalCapacity = useMemo(() => venues.reduce((s, v) => s + (v.capacity ?? 0), 0), [venues]);

  useEffect(() => {
    if (isLoading) return;
    if (total === 0) {
      if (page > 1) setPage(1);
      return;
    }
    const totalPages = Math.ceil(total / PAGE_SIZE);
    if (page > totalPages) setPage(totalPages);
  }, [isLoading, total, page]);

  function clearFilters() {
    setQuery("");
    setState("");
    setCity("");
    setPage(1);
  }

  const hasFilters = !!(query || state || city);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <p className="t-eyebrow">Infraestrutura</p>
          <h1 className="admin-page-header__title">{m.admin.estadios}</h1>
          <p style={{ color: "var(--fg-2)", fontSize: 14, margin: 0 }}>
            {m.admin.gerenciarEstadiosCadastradosNaPlataforma}
          </p>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <Link href="/admin/venues/new" className="btn btn-primary">
            <Icon.plus size={14} /> {m.admin.novoEstadio2}
          </Link>
        </div>
      </div>

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 20,
          display: "grid",
          gridTemplateColumns: "1fr 180px 200px 140px",
          gap: 12,
          alignItems: "end",
        }}
      >
        <div>
          <label className="field-label">{m.admin.busca}</label>
          <div style={{ position: "relative" }}>
            <Icon.search
              size={15}
              style={{ position: "absolute", left: 13, top: 14, color: "var(--fg-3)", pointerEvents: "none" }}
            />
            <input
              className="input"
              placeholder={m.admin.nomeCidadeUf}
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
          <label className="field-label">UF</label>
          <select
            className="select"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setPage(1);
            }}
          >
            {stateOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">{m.admin.cidade}</label>
          <input
            className="input"
            placeholder={m.admin.exSaoPaulo}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <button type="button" className="btn btn-secondary" onClick={clearFilters} disabled={!hasFilters}>
          {m.admin.limpar}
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
          {m.admin.falhaAoCarregarEstadios}
        </p>
      )}

      <div className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 240px 140px 140px 180px",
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
          <div>{m.admin.nome}</div>
          <div>{m.admin.cidadeUf}</div>
          <div style={{ textAlign: "right" }}>{m.admin.capacidade}</div>
          <div style={{ textAlign: "right" }}>{m.admin.setores}</div>
          <div style={{ textAlign: "right" }}>{m.admin.acoes}</div>
        </div>

        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: 60,
                background: "var(--bg-1)",
                opacity: 0.6,
                borderBottom: "1px solid var(--line)",
              }}
            />
          ))}

        {!isLoading && venues.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "var(--fg-3)", fontSize: 13 }}>
            {hasFilters ? m.admin.nenhumEstadioEncontradoComEsses : m.admin.nenhumEstadioCadastrado}
          </div>
        )}

        {!isLoading &&
          venues.map((v, i) => (
            <div
              key={v.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 240px 140px 140px 180px",
                padding: "18px 24px",
                alignItems: "center",
                borderBottom: i < venues.length - 1 ? "1px solid var(--line)" : 0,
                cursor: "pointer",
                transition: "background .15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-1)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: "var(--bg-3)",
                    color: "var(--brand-magenta)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon.pin size={16} />
                </div>
                <div>
                  <div
                    style={{
                      color: "var(--brand-magenta)",
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    {v.name}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 13 }}>
                <span style={{ color: "var(--fg-1)" }}>{v.city}</span>
                <span style={{ color: "var(--fg-3)", marginLeft: 6 }}>/</span>
                <span className="badge" style={{ marginLeft: 6, height: 18, fontSize: 9 }}>
                  {v.state}
                </span>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, textAlign: "right" }}>
                {formatNumberLocale(v.capacity, locale)}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  color: "var(--fg-2)",
                  textAlign: "right",
                }}
              >
                —
              </div>
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: "var(--fg-2)" }}
                  aria-label={m.admin.mapaDoEstadio}
                >
                  <Icon.map size={14} /> {m.admin.mapa}
                </button>
                <Link href={`/admin/venues`} className="btn btn-secondary btn-sm">
                  Editar
                </Link>
              </div>
            </div>
          ))}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 20,
          fontSize: 12,
          color: "var(--fg-2)",
          fontFamily: "var(--font-mono)",
        }}
      >
        {total} {m.admin.estadio2}{total === 1 ? "" : "s"} {m.admin.capacidadeSomada} {formatNumberLocale(totalCapacity, locale)} lugares
      </div>

      {total > PAGE_SIZE && (
        <div style={{ marginTop: 16 }}>
          <Pagination page={page} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
