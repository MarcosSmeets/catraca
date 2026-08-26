"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import LogoMark from "@/components/brand/LogoMark";
import { Icon } from "@/components/ui/Icon";

const EMAIL = "marcossmeets@catraca.io";
const mailto = (subject: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

const MAX = 1320;

export default function InstitucionalPage() {
  return (
    <div style={{ background: "oklch(0.08 0.008 300)", color: "var(--fg-0)", overflow: "hidden" }}>
      <Nav />
      <Hero />
      <LeaguesStrip />
      <Manifesto />
      <Problema />
      <ComoFunciona />
      <Numbers />
      <Produto />
      <Arquitetura />
      <Seguranca />
      <Fundador />
      <Investidores />
      <FAQ />
      <Contato />
      <BackHome />
      <Footer />
    </div>
  );
}

/* ---------- NAV ---------- */
function Nav() {
  const { m } = useTranslations();
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "oklch(0.10 0.008 300 / 0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div
        style={{
          maxWidth: MAX,
          margin: "0 auto",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark size={28} />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 18,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Catraca
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "var(--brand-magenta)",
              letterSpacing: "0.16em",
              padding: "3px 6px",
              border: "1px solid var(--brand-magenta-border)",
              borderRadius: 4,
              textTransform: "uppercase",
            }}
          >
            pre-seed
          </span>
        </Link>
        <nav
          className="nav-links"
          style={{
            display: "flex",
            gap: 24,
            marginLeft: 16,
            fontSize: 13,
            color: "var(--fg-1)",
          }}
        >
          {[
            [m.institutional.navProblem, "#problema"],
            [m.institutional.navHow, "#como-funciona"],
            [m.institutional.navProduct, "#produto"],
            ["Roadmap", "/roadmap"],
            [m.institutional.navFounder, "#fundador"],
            [m.institutional.navInvestors, "#investidores"],
          ].map(([l, href]) => (
            <a key={l} href={href} style={{ color: "inherit" }}>
              {l}
            </a>
          ))}
        </nav>
        <div style={{ flex: 1 }} />
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid var(--line-strong)",
            color: "var(--fg-0)",
            fontSize: 12,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          {m.institutional.backHome}
        </Link>
        <a href={mailto(m.institutional.mailTalk)} className="btn btn-primary btn-sm">
          {m.institutional.ctaTalk}
        </a>
      </div>
      <style>{`
        @media (max-width: 820px) {
          .nav-links { display: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero() {
  const { m } = useTranslations();
  return (
    <section style={{ position: "relative", padding: "80px 24px 120px", overflow: "hidden" }}>
      <CrowdBackdrop />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 60% at 70% 30%, oklch(0.64 0.22 5 / 0.32), transparent 60%)",
          pointerEvents: "none",
        }}
      />
      <div style={{ maxWidth: MAX, margin: "0 auto", position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 14px",
            borderRadius: 999,
            border: "1px solid var(--brand-magenta-border)",
            background: "var(--brand-magenta-soft)",
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "oklch(0.92 0.08 5)",
            marginBottom: 32,
          }}
        >
          <span
            style={{ width: 6, height: 6, borderRadius: 999, background: "var(--brand-magenta)" }}
          />
          {m.institutional.projetoNovoFundadorSoloBuscando}
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            fontSize: "clamp(64px, 11vw, 184px)",
            lineHeight: 0.85,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            margin: 0,
            maxWidth: "12ch",
          }}
        >
          {m.institutional.heroWord}
          <br />
          <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.heroWordEmphasis}</span>
          <br />
          {m.institutional.heroLine2}
          <br />
          {m.institutional.heroLine3}
        </h1>

        <p
          style={{
            marginTop: 36,
            maxWidth: 640,
            fontSize: 20,
            lineHeight: 1.45,
            color: "var(--fg-1)",
          }}
        >
          {m.institutional.catracaEUmaPlataformaDe}
        </p>

        <div style={{ display: "flex", gap: 14, marginTop: 40, flexWrap: "wrap" }}>
          <a
            href={mailto(m.institutional.catracaQueroTestarNoMeu)}
            className="btn btn-primary"
            style={{ padding: "16px 28px", fontSize: 14, height: "auto" }}
          >
            {m.institutional.queroTestarNoMeuClube}
            <Icon.arrow size={18} />
          </a>
          <a
            href={mailto(m.institutional.mailInvestor)}
            className="btn btn-ghost"
            style={{ padding: "16px 28px", fontSize: 14, height: "auto" }}
          >
            {m.institutional.ctaInvestor}
          </a>
        </div>

        <div
          className="hero-ticket"
          style={{
            position: "absolute",
            right: -40,
            bottom: -200,
            width: 460,
            transform: "rotate(-8deg)",
            filter: "drop-shadow(0 30px 60px oklch(0.64 0.22 5 / 0.4))",
          }}
        >
          <FloatingTicket />
        </div>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .hero-ticket { display: none; }
        }
      `}</style>
    </section>
  );
}

function CrowdBackdrop() {
  const rows = 8;
  const heads = 60;
  return (
    <svg
      viewBox="0 0 1600 600"
      preserveAspectRatio="xMidYMax slice"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}
      aria-hidden
    >
      {Array.from({ length: rows }).map((_, r) => {
        const y = 200 + r * 50;
        const scale = 1 + r * 0.25;
        const baseOpacity = 0.4 + r * 0.08;
        return Array.from({ length: heads }).map((_, i) => {
          const x = (i / heads) * 1600 + (r % 2) * 12;
          const h = 14 * scale;
          const w = 11 * scale;
          const isMagenta = (i * 7 + r * 3) % 17 === 0;
          return (
            <g key={`${r}-${i}`} opacity={baseOpacity}>
              <ellipse
                cx={x}
                cy={y}
                rx={w * 0.4}
                ry={h * 0.5}
                fill={isMagenta ? "var(--brand-magenta)" : "oklch(0.30 0.008 300)"}
              />
              <rect
                x={x - w * 0.55}
                y={y + h * 0.35}
                width={w * 1.1}
                height={h * 1.2}
                rx={3}
                fill={isMagenta ? "var(--brand-magenta)" : "oklch(0.22 0.008 300)"}
              />
            </g>
          );
        });
      })}
    </svg>
  );
}

function FakeQR({ size = 84 }: { size?: number }) {
  const cells = 21;
  const step = size / cells;
  const pattern: boolean[][] = Array.from({ length: cells }, (_, r) =>
    Array.from({ length: cells }, (_, c) => (r * 37 + c * 91 + r * c * 13) % 3 === 0),
  );
  // Finder corners
  const corner = (ox: number, oy: number) => (
    <g key={`${ox}-${oy}`}>
      <rect x={ox * step} y={oy * step} width={7 * step} height={7 * step} fill="black" />
      <rect x={(ox + 1) * step} y={(oy + 1) * step} width={5 * step} height={5 * step} fill="white" />
      <rect x={(ox + 2) * step} y={(oy + 2) * step} width={3 * step} height={3 * step} fill="black" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <rect width={size} height={size} fill="white" />
      {pattern.map((row, r) =>
        row.map((on, c) => {
          if ((r < 7 && c < 7) || (r < 7 && c > cells - 8) || (r > cells - 8 && c < 7)) return null;
          if (!on) return null;
          return <rect key={`${r}-${c}`} x={c * step} y={r * step} width={step} height={step} fill="black" />;
        }),
      )}
      {corner(0, 0)}
      {corner(cells - 7, 0)}
      {corner(0, cells - 7)}
    </svg>
  );
}

function FloatingTicket() {
  const { m } = useTranslations();
  return (
    <div
      style={{
        width: 460,
        padding: 24,
        borderRadius: 20,
        background: "linear-gradient(160deg, oklch(0.20 0.009 300), oklch(0.16 0.008 300))",
        border: "1px solid var(--line-strong)",
        boxShadow: "0 40px 80px oklch(0 0 0 / 0.5)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: "linear-gradient(90deg, var(--brand-magenta), oklch(0.64 0.22 5 / 0.4))",
        }}
      />
      <div style={{ display: "flex", gap: 18, alignItems: "flex-start", marginBottom: 20 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            background: "var(--sport-basquete)",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-display)",
            fontSize: 22,
            color: "white",
          }}
        >
          NBB
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 11,
              fontFamily: "var(--font-mono)",
              color: "var(--fg-2)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            {m.institutional.ticketRound}
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              marginTop: 4,
              lineHeight: 1.1,
              textTransform: "uppercase",
            }}
          >
            {m.institutional.francaSaoPaulo}
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-1)", marginTop: 4 }}>{m.institutional.pedrocaoSab2000}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              color: "var(--fg-2)",
              fontFamily: "var(--font-mono)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            {m.institutional.setor}
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 16, marginTop: 2 }}>
            {m.institutional.ticketStand}
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-1)" }}>{m.institutional.ticketSeatLine}</div>
        </div>
        <div
          style={{
            width: 96,
            height: 96,
            background: "white",
            borderRadius: 8,
            padding: 6,
            flexShrink: 0,
          }}
        >
          <FakeQR size={84} />
        </div>
      </div>
    </div>
  );
}

/* ---------- LEAGUES STRIP ---------- */
function LeaguesStrip() {
  const { m } = useTranslations();
  const leagues = [
    { n: "NBB", s: m.institutional.sportBasketball },
    { n: "Superliga", s: m.institutional.volei },
    { n: m.institutional.serieCD, s: m.institutional.sportFootball },
    { n: m.institutional.leagueState, s: m.institutional.sportFootball },
    { n: "LNF", s: m.institutional.sportFutsal },
    { n: "LBF", s: m.institutional.sportBasketballWomen },
  ];
  return (
    <section
      style={{
        padding: "56px 24px",
        borderTop: "1px solid var(--line)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          style={{
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            color: "var(--fg-2)",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
            marginBottom: 28,
            textAlign: "center",
          }}
        >
          {m.institutional.pensadaPraEssasLigasNinguem}
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "16px 48px",
            alignItems: "baseline",
          }}
        >
          {leagues.map((l) => (
            <div key={l.n} style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 28,
                  color: "var(--fg-1)",
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                }}
              >
                {l.n}
              </div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--fg-2)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                {l.s}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- MANIFESTO ---------- */
function Manifesto() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "120px 24px", position: "relative" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 80, alignItems: "start" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 24 }}>
              {m.institutional.manifesto}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(48px, 7vw, 76px)",
                lineHeight: 0.95,
                textTransform: "uppercase",
                letterSpacing: "-0.01em",
                margin: 0,
              }}
            >
              {m.institutional.notEvery}
              <br />
              {m.institutional.jogoE}<br />
              <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.oClassico}</span>
            </h2>
            <p style={{ marginTop: 32, fontSize: 18, lineHeight: 1.55, color: "var(--fg-1)", maxWidth: 540 }}>
              {m.institutional.umGinasioDeNbbCheio}
            </p>
            <p style={{ marginTop: 20, fontSize: 18, lineHeight: 1.55, color: "var(--fg-1)", maxWidth: 540 }}>
              {m.institutional.fuiAtrasDoQueExistia}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gap: 1,
              background: "var(--line)",
              border: "1px solid var(--line-strong)",
              borderRadius: 18,
              overflow: "hidden",
            }}
          >
            {[
              ["100%", m.institutional.daPlataformaConstruidaCheckoutApp],
              ["4", m.institutional.esportesLigasDesenhadosDesdeO],
              ["R$ 0", m.institutional.proClubeTestarOPrimeiro],
              ["1", m.institutional.fundadorEngenheiroEscrevendoCodigoE],
            ].map(([n, l]) => (
              <div key={l} style={{ background: "oklch(0.16 0.008 300)", padding: 32 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 64, lineHeight: 1, color: "var(--fg-0)" }}>
                  {n}
                </div>
                <div style={{ marginTop: 8, fontSize: 13, color: "var(--fg-1)", maxWidth: 280 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .two-col { grid-template-columns: 1fr !important; gap: 48px !important; }
        }
      `}</style>
    </section>
  );
}

/* ---------- PROBLEMA ---------- */
function Problema() {
  const { m } = useTranslations();
  const pain = [
    {
      t: m.institutional.painFee,
      d: m.institutional.clubeDeNbbPaga8,
    },
    {
      t: m.institutional.painConcertProduct,
      d: m.institutional.symplaTicketsportsElevenTodosDesenhados,
    },
    {
      t: m.institutional.ninguemLigaDeVolta,
      d: m.institutional.clubeDeSerieDLiga,
    },
    {
      t: m.institutional.dadoDoTorcedorFicaPreso,
      d: m.institutional.quemComprouTeuIngressoNao,
    },
  ];
  return (
    <section id="problema" style={{ padding: "120px 24px", background: "oklch(0.09 0.008 300)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div style={{ marginBottom: 64, maxWidth: 820 }}>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
            {m.institutional.whyIExist}
          </div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 500,
              fontSize: "clamp(44px, 6vw, 68px)",
              textTransform: "uppercase",
              lineHeight: 0.95,
              letterSpacing: "-0.01em",
              margin: 0,
            }}
          >
            {m.institutional.theBigOnes}
            <br />
            {m.institutional.naoAtendem}
            <br />
            {m.institutional.quemNaoE}<br />
            <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.bigWord}</span>
          </h2>
        </div>
        <div className="pain-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {pain.map((p, i) => (
            <div
              key={p.t}
              style={{
                padding: 32,
                borderRadius: 16,
                background: "oklch(0.14 0.008 300)",
                border: "1px solid var(--line)",
                display: "flex",
                gap: 24,
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 40,
                  color: "var(--brand-magenta)",
                  lineHeight: 1,
                  minWidth: 60,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    lineHeight: 1.15,
                  }}
                >
                  {p.t}
                </div>
                <p style={{ margin: "12px 0 0", fontSize: 14.5, color: "var(--fg-1)", lineHeight: 1.6 }}>{p.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 800px) {
          .pain-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}

/* ---------- COMO FUNCIONA ---------- */
function ComoFunciona() {
  const { m } = useTranslations();
  const steps = [
    {
      n: "01",
      t: m.institutional.stepHonestTalk,
      d: m.institutional.voceMeLigaEuAtendo,
      tag: m.institutional.week1,
    },
    {
      n: "02",
      t: m.institutional.stepSetup,
      d: m.institutional.euMapeioOLocalConfiguro,
      tag: m.institutional.weeks23,
    },
    {
      n: "03",
      t: m.institutional.primeiroJogo,
      d: m.institutional.rodoOPrimeiroEventoJunto,
      tag: m.institutional.diaDoJogo,
    },
    {
      n: "04",
      t: m.institutional.pilotoDe3Jogos,
      d: m.institutional.gratuitoSemFeeSeFuncionar,
      tag: m.institutional.posPiloto,
    },
  ];

  return (
    <section id="como-funciona" style={{ padding: "120px 24px", background: "oklch(0.12 0.008 300)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="cf-head"
          style={{ display: "flex", alignItems: "flex-end", gap: 60, marginBottom: 64, flexWrap: "wrap" }}
        >
          <div style={{ flex: "1 1 360px" }}>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              {m.institutional.pilot}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(56px, 8vw, 84px)",
                textTransform: "uppercase",
                letterSpacing: "-0.01em",
                lineHeight: 0.9,
                margin: 0,
              }}
            >
              {m.institutional.k3Jogos}
              <br />
              {m.institutional.zeroCost}
            </h2>
          </div>
          <p style={{ flex: "0 1 380px", fontSize: 16, color: "var(--fg-1)", lineHeight: 1.5 }}>
            {m.institutional.estamosPagandoPraTerClubes}
          </p>
        </div>

        <div
          className="cf-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}
        >
          {steps.map((s) => (
            <div
              key={s.n}
              style={{
                padding: 28,
                borderRadius: 16,
                background: "oklch(0.16 0.008 300)",
                border: "1px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                minHeight: 320,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 96,
                  lineHeight: 1,
                  color: "oklch(0.30 0.008 300)",
                  letterSpacing: "-0.02em",
                  position: "absolute",
                  right: 16,
                  top: 8,
                  opacity: 0.6,
                }}
              >
                {s.n}
              </div>
              <div
                style={{
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                  color: "var(--brand-magenta)",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {s.tag}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 26,
                  textTransform: "uppercase",
                  letterSpacing: "0.01em",
                  lineHeight: 1.05,
                  position: "relative",
                  zIndex: 2,
                  marginTop: "auto",
                }}
              >
                {s.t}
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--fg-1)", margin: 0, position: "relative", zIndex: 2 }}>
                {s.d}
              </p>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) { .cf-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 560px) { .cf-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}

/* ---------- NUMBERS ---------- */
function Numbers() {
  const { m } = useTranslations();
  const metrics = [
    { n: "17", l: m.institutional.activeNbbTeams, s: m.institutional.plusGoldLeague },
    { n: "12", l: m.institutional.clubesNaSuperligaM, s: m.institutional.plusWomenRegional },
    { n: "64", l: m.institutional.clubesNaSerieCD, s: m.institutional.plusStateClubs },
    { n: "16", l: m.institutional.clubesNaLnf, s: m.institutional.professionalFutsal },
    { n: "8–12%", l: m.institutional.feeMedioQuePagamHoje, s: "Sympla / TicketSports" },
    { n: "≤3%", l: m.institutional.targetFee, s: m.institutional.lowVolumeHighTech },
    { n: "R$ 0", l: m.institutional.firstPilotCost, s: m.institutional.forClubThatSaysYes },
    { n: "18m", l: m.institutional.targetRunway, s: m.institutional.withPreSeed },
  ];
  return (
    <section style={{ padding: "120px 24px", borderTop: "1px solid var(--line)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="num-head"
          style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 80, marginBottom: 64, alignItems: "end" }}
        >
          <div>
            <Mono color="var(--brand-magenta)">{m.institutional.thesis}</Mono>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(44px, 6vw, 64px)",
                lineHeight: 0.95,
                textTransform: "uppercase",
                letterSpacing: "-0.01em",
                margin: "16px 0 0",
              }}
            >
              {m.institutional.theMarket}
              <br />
              {m.institutional.queNinguemConta}
            </h2>
          </div>
          <p style={{ fontSize: 16, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 540 }}>
            {m.institutional.bilheteriaEsportivaNaoESo}
          </p>
        </div>

        <div
          className="num-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 1,
            background: "var(--line-strong)",
            border: "1px solid var(--line-strong)",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          {metrics.map((m) => (
            <div key={m.l} style={{ background: "oklch(0.13 0.008 300)", padding: "32px 24px" }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 48, lineHeight: 1, color: "var(--fg-0)" }}>
                {m.n}
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-1)", marginTop: 14, fontWeight: 500 }}>{m.l}</div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--fg-2)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginTop: 4,
                }}
              >
                {m.s}
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) { .num-grid { grid-template-columns: repeat(2, 1fr) !important; } .num-head { grid-template-columns: 1fr !important; gap: 32px !important; } }
      `}</style>
    </section>
  );
}

/* ---------- PRODUTO ---------- */
function Produto() {
  const { m } = useTranslations();
  const features = [
    [m.institutional.checkoutEmDebitoECredito, m.institutional.fluxoDePagamentoCurtoSem],
    [m.institutional.transferirGratis, m.institutional.naoVaiMandaProAmigo],
    [
      m.institutional.digitalSeasonSeat,
      m.institutional.pacoteDeTemporadaNoBolso,
    ],
    [m.institutional.rotatingQrOffline, m.institutional.tokenACada30sContra],
  ];
  return (
    <section id="produto" style={{ padding: "120px 24px", position: "relative", overflow: "hidden" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="prod-grid"
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}
        >
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              {m.institutional.navProduct}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(56px, 8vw, 80px)",
                textTransform: "uppercase",
                lineHeight: 0.9,
                letterSpacing: "-0.01em",
                margin: 0,
              }}
            >
              {m.institutional.ready}
              <br />
              {m.institutional.withoutWord}
              <br />
              {m.institutional.reservationWord}
            </h2>
            <p style={{ marginTop: 24, fontSize: 16, color: "var(--fg-1)", maxWidth: 440, lineHeight: 1.55 }}>
              {m.institutional.aPlataformaNaoESlide}
            </p>
            <div style={{ marginTop: 36, display: "grid", gap: 20 }}>
              {features.map(([t, d]) => (
                <div key={t} style={{ paddingLeft: 18, borderLeft: "2px solid var(--brand-magenta)" }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 18,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {t}
                  </div>
                  <div style={{ fontSize: 14, color: "var(--fg-1)", marginTop: 4, lineHeight: 1.5 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="phone-stage" style={{ position: "relative", height: 640 }}>
            <PhoneMock variant="ticket" offset={{ right: 0, top: 0 }} />
            <PhoneMock variant="map" offset={{ left: -20, bottom: 40 }} scale={0.88} />
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .prod-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
          .phone-stage { height: 580px !important; }
        }
      `}</style>
    </section>
  );
}

function PhoneMock({
  variant,
  offset,
  scale = 1,
}: {
  variant: "ticket" | "map";
  offset: { right?: number; left?: number; top?: number; bottom?: number };
  scale?: number;
}) {
  return (
    <div
      style={{
        width: 280,
        height: 580,
        borderRadius: 40,
        background: "oklch(0.08 0.008 300)",
        border: "1px solid var(--line-strong)",
        padding: 12,
        position: "absolute",
        right: offset.right,
        left: offset.left,
        top: offset.top,
        bottom: offset.bottom,
        transform: `scale(${scale})`,
        transformOrigin: "left bottom",
        boxShadow: "0 40px 80px oklch(0 0 0 / 0.6)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 30,
          background: variant === "map" ? "oklch(0.18 0.008 300)" : "oklch(0.14 0.008 300)",
          overflow: "hidden",
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {variant === "ticket" ? <PhoneTicket /> : <PhoneMap />}
      </div>
    </div>
  );
}

function PhoneTicket() {
  const { m } = useTranslations();
  return (
    <>
      <div
        style={{
          fontSize: 9,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {m.institutional.proximoJogoEm4h22}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 22,
          lineHeight: 1.05,
          textTransform: "uppercase",
        }}
      >
        Franca
        <br />{m.institutional.saoPaulo}
      </div>
      <div
        style={{
          background: "white",
          borderRadius: 12,
          padding: 12,
          display: "grid",
          placeItems: "center",
          marginTop: 6,
        }}
      >
        <FakeQR size={140} />
      </div>
      <div
        style={{
          fontSize: 10,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          textAlign: "center",
          letterSpacing: "0.1em",
        }}
      >
        {m.institutional.rotatingQr28}
      </div>
      <div style={{ marginTop: "auto", display: "grid", gap: 6, fontSize: 11, color: "var(--fg-1)" }}>
        <Row l={m.institutional.setor} v={m.institutional.centralStandShort} />
        <Row l={m.institutional.blockRow} v="A / 04" />
        <Row l={m.institutional.seatWord} v="12" />
      </div>
    </>
  );
}

function PhoneMap() {
  const { m } = useTranslations();
  return (
    <>
      <div
        style={{
          fontSize: 9,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {m.institutional.modoDiaDoJogo}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 18,
          lineHeight: 1.05,
          textTransform: "uppercase",
        }}
      >
        {m.institutional.howToGetThere}
        <br />
        {m.institutional.aoPedrocao}
      </div>
      <div
        style={{
          flex: 1,
          borderRadius: 12,
          background: "oklch(0.10 0.008 300)",
          position: "relative",
          overflow: "hidden",
          border: "1px solid var(--line)",
        }}
      >
        <svg viewBox="0 0 200 240" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
          <ellipse cx="100" cy="130" rx="70" ry="42" fill="oklch(0.20 0.009 300)" stroke="var(--line-strong)" strokeWidth="1" />
          <ellipse cx="100" cy="130" rx="42" ry="22" fill="var(--sport-basquete-soft)" stroke="var(--sport-basquete)" strokeWidth="0.5" />
          <path d="M0 60 Q60 80 100 90 T200 100" stroke="var(--brand-magenta)" strokeWidth="2" fill="none" />
          <circle cx="180" cy="200" r="5" fill="var(--brand-magenta)" />
          <text x="150" y="220" fill="var(--fg-1)" fontSize="9" fontFamily="var(--font-mono)">
            {m.institutional.voce}
          </text>
        </svg>
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-1)", display: "grid", gap: 4 }}>
        <Row l={m.institutional.portaoRecomendado} v={m.institutional.gateDNorth} />
        <Row l={m.institutional.estimatedQueue} v={m.institutional.minutes4} vColor="var(--success)" />
      </div>
    </>
  );
}

function Row({ l, v, vColor }: { l: string; v: string; vColor?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
      <span>{l}</span>
      <b style={{ color: vColor ?? "var(--fg-0)" }}>{v}</b>
    </div>
  );
}

/* ---------- ARQUITETURA ---------- */
function Arquitetura() {
  const { m } = useTranslations();
  const cols = [
    { t: m.institutional.torcedor, items: ["App iOS / Android", m.institutional.whitelabelSite, "Apple/Google Wallet"] },
    {
      t: "Catraca Core",
      items: [m.institutional.checkoutDebitoCredito, m.institutional.antifraudeProprio, m.institutional.rotatingQr30, "API REST + Webhooks"],
      highlight: true,
    },
    { t: m.institutional.ginasioEstadio, items: [m.institutional.validacao800ms, m.institutional.boxOfficePos, m.institutional.offlineMode, m.institutional.painelOperacao] },
    { t: m.institutional.backofficeClube, items: [m.institutional.financialDashboard, m.institutional.repasseAutomatico, m.institutional.conciliacao, m.institutional.crmTorcedor] },
  ];
  return (
    <section style={{ padding: "80px 24px 120px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          style={{
            padding: 32,
            border: "1px solid var(--line)",
            borderRadius: 16,
            background: "oklch(0.13 0.008 300)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
            <Mono color="var(--brand-magenta)">stack</Mono>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 22,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              {m.institutional.endToEndArchitecture}
            </div>
          </div>
          <div
            className="arch-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, alignItems: "stretch" }}
          >
            {cols.map((c, i) => (
              <div
                key={c.t}
                style={{
                  padding: 18,
                  borderRadius: 10,
                  background: c.highlight ? "var(--brand-magenta-soft)" : "oklch(0.10 0.008 300)",
                  border: c.highlight ? "1px solid var(--brand-magenta-border)" : "1px solid var(--line)",
                  position: "relative",
                }}
              >
                <Mono color={c.highlight ? "var(--brand-magenta)" : "var(--fg-2)"}>{c.t}</Mono>
                <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
                  {c.items.map((it) => (
                    <div
                      key={it}
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        color: "var(--fg-0)",
                        padding: "8px 10px",
                        borderRadius: 6,
                        background: c.highlight ? "oklch(0.13 0.008 300)" : "oklch(0.14 0.008 300)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      {it}
                    </div>
                  ))}
                </div>
                {i < 3 && (
                  <div
                    className="arch-arrow"
                    style={{
                      position: "absolute",
                      right: -12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--fg-3)",
                      zIndex: 2,
                    }}
                  >
                    <Icon.arrow size={16} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) {
          .arch-grid { grid-template-columns: 1fr 1fr !important; }
          .arch-arrow { display: none !important; }
        }
        @media (max-width: 560px) { .arch-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}

/* ---------- SEGURANÇA ---------- */
function Seguranca() {
  const { m } = useTranslations();
  const cards = [
    { t: m.institutional.certifiedPsp, s: "Asaas · BACEN", ok: true },
    { t: "LGPD", s: m.institutional.lgpdImplemented, ok: true },
    { t: m.institutional.rotatingQrTitle, s: m.institutional.token30s, ok: true },
    { t: m.institutional.brServers, s: "AWS sa-east-1", ok: true },
    { t: m.institutional.offlineMode, s: m.institutional.validacaoSemNet, ok: true },
    { t: "Backup", s: m.institutional.diarioRpo24h, ok: true },
    { t: "ISO 27001", s: m.ui.planejado2027, ok: false },
    { t: "SOC 2", s: m.ui.planejado2027, ok: false },
    { t: "Bug bounty", s: m.institutional.quandoTiverUsuarios, ok: false },
  ];
  return (
    <section style={{ padding: "120px 24px", background: "oklch(0.10 0.008 300)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="sec-grid"
          style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 60, alignItems: "start" }}
        >
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              {m.institutional.segurancaLgpd}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(40px, 5vw, 56px)",
                textTransform: "uppercase",
                lineHeight: 0.95,
                letterSpacing: "-0.005em",
                margin: 0,
              }}
            >
              {m.institutional.pequenoNaoE}<br />
              {m.institutional.excuseTo}<br />
              {m.institutional.beSloppy}
            </h2>
            <p style={{ marginTop: 24, fontSize: 15, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 380 }}>
              {m.institutional.naoVouMentirCertificacaoQue}
            </p>
          </div>

          <div className="sec-cards" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {cards.map((c) => (
              <div
                key={c.t}
                style={{
                  padding: 20,
                  borderRadius: 10,
                  background: "oklch(0.13 0.008 300)",
                  border: "1px solid var(--line)",
                  opacity: c.ok ? 1 : 0.55,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: c.ok ? "var(--success)" : "var(--fg-3)",
                    marginBottom: 12,
                  }}
                />
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 17,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                  }}
                >
                  {c.t}
                </div>
                <Mono>{c.s}</Mono>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) {
          .sec-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
        }
        @media (max-width: 620px) {
          .sec-cards { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </section>
  );
}

/* ---------- FUNDADOR ---------- */
function Fundador() {
  const { m } = useTranslations();
  return (
    <section id="fundador" style={{ padding: "120px 24px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div className="fund-grid" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 80, alignItems: "start" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              {m.institutional.navFounder}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(52px, 7vw, 76px)",
                textTransform: "uppercase",
                lineHeight: 0.9,
                letterSpacing: "-0.01em",
                margin: 0,
              }}
            >
              {m.institutional.hiIam}<br />
              <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.marcosName}</span>
            </h2>
            <p style={{ marginTop: 28, fontSize: 17, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 520 }}>
              {m.institutional.souEngenheiroDeSoftwarePassei}
            </p>
            <p style={{ marginTop: 20, fontSize: 17, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 520 }}>
              {m.institutional.escolhiBilheteriaDeEsportePorque}
            </p>

            <div
              style={{
                marginTop: 28,
                padding: 24,
                borderRadius: 12,
                background: "oklch(0.13 0.008 300)",
                border: "1px solid var(--line)",
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                lineHeight: 1.75,
                color: "var(--fg-1)",
                maxWidth: 560,
              }}
            >
              <div style={{ color: "var(--fg-2)", marginBottom: 10 }}>{"// founder.log"}</div>
              <div>{m.institutional.logSoftwareEngineer}</div>
              <div>{m.institutional.logYearsBuilding}</div>
              <div>{m.institutional.gtResolviComecarOMeu}</div>
              <div style={{ color: "var(--brand-magenta)" }}>{m.institutional.logChose}</div>
              <div>{m.institutional.gtFocoEsporteMedioBrasileiro}</div>
              <div style={{ color: "var(--fg-2)", marginTop: 10 }}>{m.institutional.logStatus}</div>
              <div>{m.institutional.gtPlataformaConstruidaETestada}</div>
              <div>{m.institutional.logClients}</div>
              <div>{m.institutional.logTeam}</div>
              <div>{m.institutional.gtProximaMeta3Pilotos}</div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
              <a
                href={mailto(m.institutional.mailFounder)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 20px",
                  borderRadius: 999,
                  border: "1px solid var(--line-strong)",
                  color: "var(--fg-0)",
                  fontSize: 13,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                {EMAIL}
              </a>
              <a
                href="https://www.linkedin.com/in/marcossmeets/"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 20px",
                  borderRadius: 999,
                  border: "1px solid var(--line-strong)",
                  color: "var(--fg-0)",
                  fontSize: 13,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                LinkedIn · Marcos Smeets
              </a>
            </div>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            <div
              style={{
                aspectRatio: "4/5",
                borderRadius: 20,
                overflow: "hidden",
                background: "linear-gradient(160deg, oklch(0.22 0.010 300), oklch(0.14 0.008 300))",
                border: "1px solid var(--line-strong)",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--font-display)",
                  fontSize: 180,
                  color: "var(--brand-magenta)",
                  opacity: 0.3,
                  letterSpacing: "-0.05em",
                }}
              >
                MS
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 24,
                  bottom: 24,
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  color: "var(--fg-2)",
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                }}
              >
                {m.institutional.photoSoon}
              </div>
            </div>
            <div
              style={{
                padding: 24,
                borderRadius: 16,
                background: "oklch(0.14 0.008 300)",
                border: "1px solid var(--line)",
              }}
            >
              <Mono color="var(--brand-magenta)">{m.institutional.forNow}</Mono>
              <div style={{ display: "grid", gap: 10, fontSize: 14, color: "var(--fg-1)", marginTop: 12 }}>
                <StatRow l={m.institutional.founders} v={m.institutional.oneMe} />
                <StatRow l={m.institutional.funcionarios} v="0" />
                <StatRow l={m.institutional.platform} v={m.institutional.construida} vColor="var(--success)" />
                <StatRow l={m.institutional.clients} v={m.institutional.zeroForNow} vColor="var(--warn)" last />
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) {
          .fund-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
        }
      `}</style>
    </section>
  );
}

function StatRow({
  l,
  v,
  vColor,
  last,
}: {
  l: string;
  v: string;
  vColor?: string;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        borderBottom: last ? "none" : "1px solid var(--line)",
        paddingBottom: last ? 0 : 10,
      }}
    >
      <span>{l}</span>
      <b style={{ color: vColor ?? "var(--fg-0)" }}>{v}</b>
    </div>
  );
}

/* ---------- INVESTIDORES ---------- */
function Investidores() {
  const { m } = useTranslations();
  return (
    <section id="investidores" style={{ padding: "120px 24px", position: "relative", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 50% at 30% 50%, oklch(0.64 0.22 5 / 0.18), transparent 60%)",
        }}
      />
      <div style={{ maxWidth: MAX, margin: "0 auto", position: "relative", zIndex: 2 }}>
        <div
          className="inv-card"
          style={{
            padding: "64px 48px",
            borderRadius: 24,
            background: "linear-gradient(160deg, oklch(0.18 0.008 300), oklch(0.13 0.008 300))",
            border: "1px solid var(--line-strong)",
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 64,
            alignItems: "center",
          }}
        >
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              {m.institutional.forInvestors}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 500,
                fontSize: "clamp(44px, 6vw, 64px)",
                textTransform: "uppercase",
                lineHeight: 0.95,
                letterSpacing: "-0.005em",
                margin: 0,
              }}
            >
              {m.institutional.preSeed}<br />
              R$ 200k–1M.<br />
              <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.honest}</span>
            </h2>
            <p style={{ marginTop: 24, fontSize: 16, color: "var(--fg-1)", lineHeight: 1.55, maxWidth: 480 }}>
              {m.institutional.queroLevantarEntreR200}
            </p>
            <p style={{ marginTop: 16, fontSize: 14, color: "var(--fg-2)", lineHeight: 1.55, maxWidth: 480 }}>
              {m.institutional.naoTenhoTracaoAindaA}
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
              <a
                href={mailto(m.institutional.mailScheduleInvestor)}
                className="btn btn-primary"
                style={{ padding: "14px 22px", height: "auto" }}
              >
                {m.institutional.scheduleCall}
              </a>
              <a
                href={mailto(m.institutional.mailOnePager)}
                className="btn btn-ghost"
                style={{ padding: "14px 22px", height: "auto" }}
              >
                {m.institutional.wantOnePager}
              </a>
            </div>
          </div>

          <div style={{ padding: 24, background: "oklch(0.10 0.008 300)", border: "1px solid var(--line)", borderRadius: 14 }}>
            <Mono>{m.institutional.useOfCapital}</Mono>
            <UseOfFunds />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
              <KV n="R$ 200k" l={m.institutional.minimoAceito} />
              <KV n="R$ 1M" l={m.institutional.roundCap} />
              <KV n="SAFE" l="instrumento" />
              <KV n="2026" l={m.institutional.closeRound} color="var(--brand-magenta)" />
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1000px) {
          .inv-card { grid-template-columns: 1fr !important; gap: 40px !important; padding: 40px 28px !important; }
        }
      `}</style>
    </section>
  );
}

function KV({ n, l, color }: { n: string; l: string; color?: string }) {
  return (
    <div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 28, color: color ?? "var(--fg-0)" }}>{n}</div>
      <Mono>{l}</Mono>
    </div>
  );
}

function UseOfFunds() {
  const { m } = useTranslations();
  const rows = [
    { l: m.institutional.salarioFundador12m, pct: 35, c: "var(--brand-magenta)" },
    { l: m.institutional.primeiroDevAPartirDo, pct: 25, c: "var(--sport-basquete)" },
    { l: m.institutional.subsidisedPilots, pct: 15, c: "var(--sport-volei)" },
    { l: m.institutional.infrastructureCost, pct: 10, c: "var(--sport-futsal)" },
    { l: m.institutional.juridicoContadorDpo, pct: 8, c: "var(--info)" },
    { l: m.institutional.reserveLine, pct: 7, c: "var(--fg-3)" },
  ];
  return (
    <div style={{ marginTop: 18 }}>
      <div style={{ display: "flex", height: 28, borderRadius: 6, overflow: "hidden", border: "1px solid var(--line)" }}>
        {rows.map((r) => (
          <div
            key={r.l}
            style={{
              width: `${r.pct}%`,
              background: r.c,
              opacity: 0.85,
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "white",
              letterSpacing: "0.05em",
            }}
          >
            {r.pct >= 10 ? r.pct + "%" : ""}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {rows.map((r) => (
          <div
            key={r.l}
            style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--font-mono)", fontSize: 11 }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 2, background: r.c }} />
            <span style={{ flex: 1, color: "var(--fg-1)" }}>{r.l}</span>
            <span style={{ color: "var(--fg-0)" }}>{r.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- FAQ ---------- */
function FAQ() {
  const { m } = useTranslations();
  const qs = [
    {
      q: m.institutional.vocesJaRodamEmAlgum,
      a: m.institutional.naoAPlataformaEstaConstruida,
    },
    {
      q: m.institutional.quemEstaTocandoIsso,
      a: m.institutional.souEuMarcosSmeetsFundador,
    },
    {
      q: m.institutional.porQueEsportesMenoresE,
      a: m.institutional.porqueBrasileiraoAJaTem,
    },
    {
      q: m.institutional.quantoVaoCobrar,
      a: m.institutional.pilotoPrimeiros3JogosZero,
    },
    {
      q: m.institutional.faqInvestorHow,
      a: `${EMAIL}${m.institutional.faqInvestorAnswer}`,
    },
    {
      q: m.institutional.eSeEuForFederacao,
      a: m.institutional.tambemQueroConversarFederacaoAjuda,
    },
  ];
  const [open, setOpen] = useState(0);
  return (
    <section style={{ padding: "120px 24px", background: "oklch(0.10 0.008 300)" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
          {m.institutional.questions}
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            fontSize: "clamp(44px, 6vw, 64px)",
            textTransform: "uppercase",
            lineHeight: 0.9,
            letterSpacing: "-0.01em",
            margin: "0 0 56px",
          }}
        >
          {m.institutional.antesDeVoce}<br />
          {m.institutional.toAsk}
        </h2>

        <div style={{ display: "grid", gap: 0 }}>
          {qs.map((q, i) => {
            const isOpen = open === i;
            return (
              <div key={i} style={{ borderTop: "1px solid var(--line)", padding: "24px 0" }}>
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    width: "100%",
                    textAlign: "left",
                    padding: 0,
                    background: "none",
                    color: "var(--fg-0)",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 22,
                      textTransform: "uppercase",
                      letterSpacing: "0.01em",
                      flex: 1,
                    }}
                  >
                    {q.q}
                  </div>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 999,
                      border: "1px solid var(--line-strong)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--brand-magenta)",
                      transform: isOpen ? "rotate(45deg)" : "none",
                      transition: "transform .25s",
                      flexShrink: 0,
                    }}
                  >
                    <Icon.plus size={16} />
                  </div>
                </button>
                {isOpen && (
                  <p style={{ marginTop: 16, fontSize: 15, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 720 }}>{q.a}</p>
                )}
              </div>
            );
          })}
          <div style={{ borderTop: "1px solid var(--line)" }} />
        </div>
      </div>
    </section>
  );
}

/* ---------- CONTATO ---------- */
function Contato() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "140px 24px 100px", position: "relative", overflow: "hidden" }}>
      <CrowdBackdrop />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, transparent, oklch(0.10 0.008 300) 80%)",
        }}
      />
      <div style={{ maxWidth: 980, margin: "0 auto", position: "relative", zIndex: 2, textAlign: "center" }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            fontSize: "clamp(56px, 9vw, 140px)",
            textTransform: "uppercase",
            lineHeight: 0.85,
            letterSpacing: "-0.02em",
            margin: 0,
          }}
        >
          {m.institutional.sendMe}<br />
          <span style={{ color: "var(--brand-magenta)" }}>{m.institutional.anEmail}</span>
        </h2>
        <p style={{ marginTop: 28, fontSize: 18, color: "var(--fg-1)", lineHeight: 1.5, maxWidth: 560, margin: "28px auto 0" }}>
          {m.institutional.clubeDeNbbTimeDe} {EMAIL}{m.institutional.sameDayReply}
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 40, flexWrap: "wrap" }}>
          <a
            href={mailto(m.institutional.catracaOla)}
            className="btn btn-primary"
            style={{ padding: "18px 32px", fontSize: 14, height: "auto" }}
          >
            {EMAIL}
            <Icon.arrow size={18} />
          </a>
          <a
            href="https://www.linkedin.com/in/marcossmeets/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
            style={{ padding: "18px 32px", fontSize: 14, height: "auto" }}
          >
            LinkedIn · Marcos Smeets
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- BACK HOME ---------- */
function BackHome() {
  const { m } = useTranslations();
  return (
    <section style={{ padding: "0 24px 100px" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            padding: "28px 32px",
            borderRadius: 18,
            background: "oklch(0.14 0.008 300)",
            border: "1px solid var(--line-strong)",
            color: "var(--fg-0)",
          }}
        >
          <div>
            <Mono color="var(--brand-magenta)">{m.institutional.likedIt}</Mono>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(24px, 3vw, 32px)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                marginTop: 8,
              }}
            >
              {m.institutional.voltarPraHomeDoCatraca}
            </div>
          </div>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              background: "var(--brand-magenta)",
              color: "white",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon.arrow size={22} />
          </div>
        </Link>
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */
function Footer() {
  const { m } = useTranslations();
  return (
    <footer style={{ padding: "60px 24px 40px", borderTop: "1px solid var(--line)", background: "oklch(0.08 0.008 300)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="foot-grid"
          style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <LogoMark size={32} />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 22,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Catraca
              </span>
            </div>
            <p style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.55, maxWidth: 280 }}>
              {m.institutional.bilheteriaDecenteProEsporteBrasileiro}
            </p>
          </div>
          <FooterCol
            t={m.institutional.forWhom}
            items={[m.institutional.clubesDeNbb, m.institutional.voleiSuperliga, m.institutional.serieCD, m.institutional.lnfFutsal]}
          />
          <FooterCol
            t={m.institutional.navProduct}
            items={[
              { l: m.institutional.catracaHome, href: "/" },
              { l: m.institutional.sobre, href: "/sobre" },
              { l: "Roadmap", href: "/roadmap" },
              { l: m.institutional.forOrganizers, href: "/para-organizadores" },
            ]}
          />
          <FooterCol
            t={m.institutional.company}
            items={[
              { l: m.institutional.navFounder, href: "#fundador" },
              { l: m.institutional.navInvestors, href: "#investidores" },
              { l: EMAIL, href: mailto(m.institutional.mailContact) },
            ]}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 24,
            borderTop: "1px solid var(--line)",
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            color: "var(--fg-2)",
            letterSpacing: "0.08em",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>{m.institutional.k2026CatracaMarcosSmeetsSao}</div>
          <div style={{ display: "flex", gap: 18 }}>
            <span>{m.institutional.version}</span>
            <span style={{ color: "var(--warn)" }}>{m.institutional.buscandoPrimeirosClubes}</span>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 800px) {
          .foot-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </footer>
  );
}

function FooterCol({
  t,
  items,
}: {
  t: string;
  items: Array<string | { l: string; href: string }>;
}) {
  return (
    <div>
      <div
        style={{
          fontSize: 11,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          marginBottom: 16,
        }}
      >
        {t}
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {items.map((it) => {
          if (typeof it === "string") {
            return (
              <span key={it} style={{ fontSize: 13, color: "var(--fg-1)" }}>
                {it}
              </span>
            );
          }
          const isInternal = it.href.startsWith("/") || it.href.startsWith("#");
          if (isInternal && it.href.startsWith("/")) {
            return (
              <Link key={it.l} href={it.href} style={{ fontSize: 13, color: "var(--fg-1)" }}>
                {it.l}
              </Link>
            );
          }
          return (
            <a key={it.l} href={it.href} style={{ fontSize: 13, color: "var(--fg-1)" }}>
              {it.l}
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- helpers ---------- */
function Mono({ children, color = "var(--fg-2)" }: { children: React.ReactNode; color?: string }) {
  return (
    <span
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color,
      }}
    >
      {children}
    </span>
  );
}
