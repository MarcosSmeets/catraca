"use client";

import Link from "next/link";
import { useState } from "react";
import MainLayout from "@/components/features/MainLayout";
import EventCard from "@/components/features/EventCard";
import SportBadge from "@/components/features/SportBadge";
import { MatchdayHero } from "@/components/features/matchday/MatchdayHero";
import Icon from "@/components/ui/Icon";
import { EventCardSkeleton } from "@/components/ui/Skeleton";
import { useDefaultOrgEvents } from "@/lib/events-api";
import { DEFAULT_PUBLIC_ORG_SLUG } from "@/lib/default-org-slug";
import { SPORTS, getSportKey, type SportKey } from "@/lib/sports";
import { formatDate, type Event, type SportType } from "@/lib/mock-data";

// SportKey now matches the backend slug (lowercase). Keep this map for clarity
// even though it's an identity mapping for the curated sports.
const SPORT_KEY_TO_TYPE: Record<string, SportType> = {
  futebol: "futebol",
  basquete: "basquete",
  volei: "volei",
  futsal: "futsal",
  tenis: "tenis",
  natacao: "natacao",
};

const FILTERS: Array<{ key: "todos" | SportKey; label: string }> = [
  { key: "todos", label: "Todos os esportes" },
  { key: "futebol", label: "Futebol" },
  { key: "basquete", label: "Basquete" },
  { key: "volei", label: "Vôlei" },
  { key: "futsal", label: "Futsal" },
];

export default function HomePage() {
  const { data, isLoading } = useDefaultOrgEvents({
    limit: 12,
    dateFrom: new Date().toISOString().split("T")[0],
  });
  const events: Event[] = data?.events ?? [];
  const [filter, setFilter] = useState<"todos" | SportKey>("todos");

  const hero = events[0];
  const heroSportKey = hero ? getSportKey(hero.sport) ?? "futebol" : "futebol";
  const heroMeta = SPORTS[heroSportKey];
  const HeroSportIcon = Icon[heroMeta.icon];

  const filteredList =
    filter === "todos"
      ? events
      : events.filter((e) => getSportKey(e.sport) === filter);

  return (
    <MainLayout>
      <MatchdayHero />
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          minHeight: 620,
          background: `
            radial-gradient(700px 380px at 80% 30%, ${heroMeta.color}22, transparent 70%),
            linear-gradient(180deg, var(--bg-0) 0%, var(--bg-1) 100%)
          `,
          overflow: "hidden",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(135deg, ${heroMeta.color}14 0 2px, transparent 2px 22px)`,
            opacity: 0.6,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -80,
            top: 80,
            opacity: 0.15,
            color: heroMeta.color,
            pointerEvents: "none",
          }}
        >
          <HeroSportIcon size={540} stroke={1} />
        </div>
        <div
          style={{
            position: "relative",
            maxWidth: 1280,
            margin: "0 auto",
            padding: "96px 32px 64px",
          }}
        >
          {hero ? (
            <>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                <span className="badge badge-magenta">Em destaque</span>
                <SportBadge sport={hero.sport} variant="dot" />
                <span className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
                  · {hero.league}
                </span>
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 500,
                  fontSize: "clamp(64px, 11vw, 160px)",
                  lineHeight: 0.88,
                  margin: 0,
                  letterSpacing: "0.01em",
                  textTransform: "uppercase",
                }}
              >
                {hero.homeTeam}
                <br />
                <span
                  style={{
                    color: "var(--fg-2)",
                    fontSize: "0.55em",
                    fontWeight: 400,
                  }}
                >
                  vs
                </span>
                <br />
                {hero.awayTeam}
              </h1>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                  marginTop: 28,
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "var(--fg-1)",
                    fontSize: 16,
                  }}
                >
                  <Icon.pin size={18} stroke={1.6} />
                  {hero.venue.name} · {hero.venue.city}, {hero.venue.state}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "var(--fg-1)",
                    fontSize: 16,
                  }}
                >
                  <Icon.calendar size={18} stroke={1.6} />
                  {formatDate(hero.startsAt)}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 40, flexWrap: "wrap" }}>
                <Link
                  href={`/e/${DEFAULT_PUBLIC_ORG_SLUG}/events/${hero.id}`}
                  className="btn btn-primary btn-lg"
                  style={{ textDecoration: "none" }}
                >
                  Ver ingressos <Icon.arrow size={18} />
                </Link>
                <Link
                  href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
                  className="btn btn-secondary btn-lg"
                  style={{ textDecoration: "none" }}
                >
                  Explorar tudo
                </Link>
              </div>
            </>
          ) : (
            <div style={{ maxWidth: 640 }}>
              <div
                style={{
                  height: 24,
                  width: 160,
                  background: "var(--bg-3)",
                  borderRadius: 6,
                  marginBottom: 24,
                }}
              />
              <div
                style={{
                  height: 120,
                  background: "var(--bg-3)",
                  borderRadius: 12,
                  marginBottom: 16,
                }}
              />
              <div
                style={{
                  height: 40,
                  width: 240,
                  background: "var(--bg-3)",
                  borderRadius: 8,
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ── FILTER BAR ─────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--bg-0)",
          borderBottom: "1px solid var(--line)",
          position: "sticky",
          top: 64,
          zIndex: 10,
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "14px 32px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            overflowX: "auto",
          }}
        >
          {FILTERS.map(({ key, label }) => {
            const active = filter === key;
            const meta = key === "todos" ? null : SPORTS[key];
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className="btn btn-sm"
                style={{
                  background: active
                    ? meta
                      ? meta.soft
                      : "var(--brand-magenta-soft)"
                    : "transparent",
                  color: active
                    ? meta
                      ? meta.color
                      : "var(--brand-magenta)"
                    : "var(--fg-1)",
                  border: `1px solid ${
                    active
                      ? meta
                        ? meta.color
                        : "var(--brand-magenta-border)"
                      : "var(--line)"
                  }`,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontSize: 11,
                  height: 34,
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </button>
            );
          })}
          <div style={{ flex: 1 }} />
          <Link
            href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
            className="btn btn-ghost btn-sm"
            style={{
              color: "var(--fg-1)",
              fontSize: 11,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
          >
            <Icon.filter size={14} /> Filtros
          </Link>
        </div>
      </section>

      {/* ── EM ALTA AGORA ──────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px 24px" }}>
        <div style={{ display: "flex", alignItems: "baseline", marginBottom: 28 }}>
          <div>
            <div className="t-eyebrow">Jogos da semana</div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 48,
                textTransform: "uppercase",
                margin: "6px 0 0",
                letterSpacing: "0.02em",
                fontWeight: 500,
              }}
            >
              Em alta agora
            </h2>
          </div>
          <Link
            href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}`}
            style={{
              marginLeft: "auto",
              color: "var(--brand-magenta)",
              fontSize: 13,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              textDecoration: "none",
            }}
          >
            Ver todos <Icon.chevron size={14} />
          </Link>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <EventCardSkeleton key={i} />)
            : filteredList
                .slice(0, 8)
                .map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    orgSlug={DEFAULT_PUBLIC_ORG_SLUG}
                  />
                ))}
        </div>
      </section>

      {/* ── POR ESPORTE ────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "40px 32px 48px" }}>
        <div className="t-eyebrow" style={{ marginBottom: 8 }}>
          Por esporte
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 48,
            textTransform: "uppercase",
            margin: "6px 0 28px",
            letterSpacing: "0.02em",
            fontWeight: 500,
          }}
        >
          Escolha sua paixão
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          {(Object.keys(SPORTS) as SportKey[]).map((key) => {
            const s = SPORTS[key];
            const SportIcon = Icon[s.icon];
            const count = events.filter((e) => getSportKey(e.sport) === key).length;
            return (
              <Link
                key={key}
                href={`/search?org=${DEFAULT_PUBLIC_ORG_SLUG}&sport=${SPORT_KEY_TO_TYPE[key]}`}
                style={{
                  position: "relative",
                  padding: "28px 24px",
                  background: `linear-gradient(135deg, ${s.soft}, var(--bg-2) 80%)`,
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-4)",
                  overflow: "hidden",
                  minHeight: 180,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "transform .2s var(--ease), border-color .2s",
                  textDecoration: "none",
                  color: "inherit",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.borderColor = s.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "";
                  e.currentTarget.style.borderColor = "var(--line)";
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    right: -20,
                    bottom: -30,
                    color: s.color,
                    opacity: 0.3,
                  }}
                >
                  <SportIcon size={180} stroke={1.2} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 36,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                      lineHeight: 1,
                    }}
                  >
                    {s.label}
                  </div>
                  <div
                    style={{
                      color: "var(--fg-2)",
                      fontSize: 12,
                      marginTop: 8,
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {count} evento{count !== 1 ? "s" : ""} · próximas semanas
                  </div>
                </div>
                <div
                  style={{
                    color: s.color,
                    fontSize: 13,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    position: "relative",
                  }}
                >
                  Explorar <Icon.chevron size={14} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── VALUE PROPS ────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--bg-1)",
          borderTop: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "64px 32px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 24,
          }}
        >
          {(
            [
              {
                icon: "qr" as const,
                title: "Ingresso digital",
                desc: "Seu QR code chega na hora da compra. Apresente na catraca.",
              },
              {
                icon: "refresh" as const,
                title: "Revenda segura",
                desc: "Não vai mais? Revenda pela plataforma. Pagamento via PIX ou cartão.",
              },
              {
                icon: "shield" as const,
                title: "Das séries às ligas regionais",
                desc: "Do Brasileirão ao NBB, da Superliga aos campeonatos estaduais.",
              },
            ]
          ).map((x) => {
            const I = Icon[x.icon];
            return (
              <div
                key={x.title}
                style={{ display: "flex", gap: 18, alignItems: "flex-start" }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: "var(--brand-magenta-soft)",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--brand-magenta)",
                    flexShrink: 0,
                  }}
                >
                  <I size={22} />
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{x.title}</div>
                  <div
                    style={{
                      color: "var(--fg-1)",
                      fontSize: 14,
                      marginTop: 6,
                      lineHeight: 1.5,
                    }}
                  >
                    {x.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </MainLayout>
  );
}
