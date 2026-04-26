"use client";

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
            ["Problema", "#problema"],
            ["Como funciona", "#como-funciona"],
            ["Produto", "#produto"],
            ["Roadmap", "/roadmap"],
            ["Fundador", "#fundador"],
            ["Investidores", "#investidores"],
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
          ← Home
        </Link>
        <a href={mailto("Catraca · quero conversar")} className="btn btn-primary btn-sm">
          Quero conversar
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
          Projeto novo · fundador solo · buscando primeiros clubes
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
          Bilheteria
          <br />
          <span style={{ color: "var(--brand-magenta)" }}>decente</span>
          <br />
          pra quem joga
          <br />
          fora do A.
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
          Catraca é uma plataforma de bilheteria feita pra NBB, Superliga, Série C/D, estaduais, LNF —
          o esporte brasileiro que os grandes não atendem bem. Construída por um engenheiro, pronta
          pra rodar.
        </p>

        <div style={{ display: "flex", gap: 14, marginTop: 40, flexWrap: "wrap" }}>
          <a
            href={mailto("Catraca · quero testar no meu clube")}
            className="btn btn-primary"
            style={{ padding: "16px 28px", fontSize: 14, height: "auto" }}
          >
            Quero testar no meu clube
            <Icon.arrow size={18} />
          </a>
          <a
            href={mailto("Catraca · sou investidor")}
            className="btn btn-ghost"
            style={{ padding: "16px 28px", fontSize: 14, height: "auto" }}
          >
            Sou investidor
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
            NBB · Rodada 18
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
            Franca × São Paulo
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-1)", marginTop: 4 }}>Pedrocão · Sáb 20:00</div>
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
            Setor
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 16, marginTop: 2 }}>
            ARQUIB. CENTRAL
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-1)" }}>Bloco A · Fila 4 · Cad. 12</div>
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
  const leagues = [
    { n: "NBB", s: "Basquete" },
    { n: "Superliga", s: "Vôlei" },
    { n: "Série C/D", s: "Futebol" },
    { n: "Estaduais", s: "Futebol" },
    { n: "LNF", s: "Futsal" },
    { n: "LBF", s: "Basquete fem." },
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
          Pensada pra essas ligas (ninguém é cliente ainda — queremos você)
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
  return (
    <section style={{ padding: "120px 24px", position: "relative" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 80, alignItems: "start" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 24 }}>
              Manifesto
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
              Nem todo
              <br />
              jogo é<br />
              <span style={{ color: "var(--brand-magenta)" }}>o clássico.</span>
            </h2>
            <p style={{ marginTop: 32, fontSize: 18, lineHeight: 1.55, color: "var(--fg-1)", maxWidth: 540 }}>
              Um ginásio de NBB cheio. Uma final da Superliga. Um clássico estadual na Série C. A
              emoção é igual. A infraestrutura, não. Quem joga fora do eixo do Brasileirão A usa
              planilha, catraca manual e Sympla como se fosse 2008.
            </p>
            <p style={{ marginTop: 20, fontSize: 18, lineHeight: 1.55, color: "var(--fg-1)", maxWidth: 540 }}>
              Fui atrás do que existia, não gostei, e comecei a construir. Catraca nasce do outro
              lado: um produto desenhado pra um clube de 5 mil lugares operar como um de 50 mil —
              pelo mesmo preço que hoje ele paga pra um sistema genérico.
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
              ["100%", "da plataforma construída — checkout, app, painel, validação"],
              ["4", "esportes/ligas desenhados desde o dia 1 (basquete, vôlei, futebol menor, futsal)"],
              ["R$ 0", "pro clube testar o primeiro jogo — setup e fee por nossa conta"],
              ["1", "fundador. Engenheiro. Escrevendo código e respondendo email."],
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
  const pain = [
    {
      t: "Taxa que come o lucro",
      d: "Clube de NBB paga 8–12% de fee sobre ingresso de R$ 40. Num jogo de 3 mil pessoas, vai R$ 12 mil só de taxa. É um jogador inteiro da temporada.",
    },
    {
      t: "Produto feito pra show",
      d: "Sympla, TicketSports, Eleven — todos desenhados pra show do Coldplay. Clube de vôlei adaptando formulário de show é produtividade zero.",
    },
    {
      t: "Ninguém liga de volta",
      d: "Clube de Série D liga pra TicketSports e espera 3 semanas. Catraca: liga pro fundador e ele atende. Simples assim, enquanto for pequeno.",
    },
    {
      t: "Dado do torcedor fica preso",
      d: "Quem comprou teu ingresso? Não sei, tá com o Sympla. Catraca devolve essa base pro clube — marketing próprio, renovação direta, sem intermediário.",
    },
  ];
  return (
    <section id="problema" style={{ padding: "120px 24px", background: "oklch(0.09 0.008 300)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div style={{ marginBottom: 64, maxWidth: 820 }}>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
            Por que existo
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
            Os grandes
            <br />
            não atendem
            <br />
            quem não é<br />
            <span style={{ color: "var(--brand-magenta)" }}>grande.</span>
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
  const steps = [
    {
      n: "01",
      t: "Conversa honesta",
      d: "Você me liga, eu atendo. Entendo o tamanho do ginásio, o calendário e o que hoje dá dor de cabeça. Sem CRM, sem proposta-padrão de 40 slides.",
      tag: "Semana 1",
    },
    {
      n: "02",
      t: "Setup em 2 semanas",
      d: "Eu mapeio o local, configuro os lotes, conecto o gateway de pagamento na sua conta e treino quem fica na portaria. Você não precisa de equipe de TI.",
      tag: "Semanas 2–3",
    },
    {
      n: "03",
      t: "Primeiro jogo",
      d: "Rodo o primeiro evento junto com você, presencial ou remoto. Erros eu corrijo no sábado à noite — não na reunião de segunda.",
      tag: "Dia do jogo",
    },
    {
      n: "04",
      t: "Piloto de 3 jogos",
      d: "Gratuito. Sem fee. Se funcionar, a gente fecha. Se não funcionar, você volta pro que usava sem ter gasto nada.",
      tag: "Pós-piloto",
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
              Piloto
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
              3 jogos.
              <br />
              Custo zero.
            </h2>
          </div>
          <p style={{ flex: "0 1 380px", fontSize: 16, color: "var(--fg-1)", lineHeight: 1.5 }}>
            Estamos pagando pra ter clubes e eventos rodando. Literalmente: os três primeiros pilotos
            são gratuitos, com setup incluso. Em troca, quero seu feedback bruto.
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
  const metrics = [
    { n: "17", l: "times ativos na NBB", s: "+ Liga Ouro / Dev" },
    { n: "12", l: "clubes na Superliga M", s: "+ 12 fem. + regionais" },
    { n: "64", l: "clubes na Série C/D", s: "+ 400+ estaduais" },
    { n: "16", l: "clubes na LNF", s: "futsal profissional" },
    { n: "8–12%", l: "fee médio que pagam hoje", s: "Sympla / TicketSports" },
    { n: "≤3%", l: "fee alvo da Catraca", s: "volume baixo, tecnologia alta" },
    { n: "R$ 0", l: "custo do 1º piloto", s: "pra clube que topar" },
    { n: "18m", l: "runway alvo", s: "com pre-seed R$ 200k–1M" },
  ];
  return (
    <section style={{ padding: "120px 24px", borderTop: "1px solid var(--line)" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div
          className="num-head"
          style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 80, marginBottom: 64, alignItems: "end" }}
        >
          <div>
            <Mono color="var(--brand-magenta)">Tese</Mono>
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
              O mercado
              <br />
              que ninguém conta.
            </h2>
          </div>
          <p style={{ fontSize: 16, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 540 }}>
            Bilheteria esportiva não é só Brasileirão A. Somados, NBB, Superliga, Série C/D,
            estaduais e LNF movimentam público e ingresso suficiente pra sustentar uma plataforma
            inteira — e estão praticamente abandonados pelos players atuais.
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
  const features = [
    ["Checkout em débito e crédito", "Fluxo de pagamento curto, sem cadastro obrigatório. Pix entra no roadmap assim que o PSP homologar."],
    ["Transferir grátis", "Não vai? Manda pro amigo em 3 toques. Sem taxa, sem cambismo, rastreável."],
    [
      "Cadeira cativa digital",
      "Pacote de temporada no bolso, renovação automática, troca de jogo sem dor. Fundamental em ginásio de NBB.",
    ],
    ["QR rotativo + modo offline", "Token a cada 30s contra print. Validação sem internet pra ginásio em cidade pequena."],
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
              Produto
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
              Pronto.
              <br />
              Sem
              <br />
              reserva.
            </h2>
            <p style={{ marginTop: 24, fontSize: 16, color: "var(--fg-1)", maxWidth: 440, lineHeight: 1.55 }}>
              A plataforma não é slide de pitch — é código rodando. Tudo abaixo foi construído e
              testado. Falta agora rodar com gente de verdade comprando ingresso de verdade.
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
        Próximo jogo · em 4h22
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
        <br />× São Paulo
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
        QR rotativo · 28s
      </div>
      <div style={{ marginTop: "auto", display: "grid", gap: 6, fontSize: 11, color: "var(--fg-1)" }}>
        <Row l="Setor" v="Arq. central" />
        <Row l="Bloco / fila" v="A / 04" />
        <Row l="Cadeira" v="12" />
      </div>
    </>
  );
}

function PhoneMap() {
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
        Modo dia-do-jogo
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 18,
          lineHeight: 1.05,
          textTransform: "uppercase",
        }}
      >
        Como chegar
        <br />
        ao Pedrocão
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
            VOCÊ
          </text>
        </svg>
      </div>
      <div style={{ fontSize: 11, color: "var(--fg-1)", display: "grid", gap: 4 }}>
        <Row l="Portão recomendado" v="D · Norte" />
        <Row l="Fila estimada" v="4 min" vColor="var(--success)" />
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
  const cols = [
    { t: "Torcedor", items: ["App iOS / Android", "Site whitelabel", "Apple/Google Wallet"] },
    {
      t: "Catraca Core",
      items: ["Checkout débito/crédito", "Antifraude próprio", "QR rotativo · 30s", "API REST + Webhooks"],
      highlight: true,
    },
    { t: "Ginásio / estádio", items: ["Validação 800ms", "PDV bilheteria", "Modo offline", "Painel operação"] },
    { t: "Backoffice clube", items: ["Painel financeiro", "Repasse automático", "Conciliação", "CRM torcedor"] },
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
              Arquitetura ponta-a-ponta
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
  const cards = [
    { t: "PSP Certificado", s: "Asaas · BACEN", ok: true },
    { t: "LGPD", s: "implementado · DPO ext.", ok: true },
    { t: "QR Rotativo", s: "token 30s", ok: true },
    { t: "Servidores BR", s: "AWS sa-east-1", ok: true },
    { t: "Modo offline", s: "validação sem net", ok: true },
    { t: "Backup", s: "diário · RPO 24h", ok: true },
    { t: "ISO 27001", s: "planejado (2027)", ok: false },
    { t: "SOC 2", s: "planejado (2027)", ok: false },
    { t: "Bug bounty", s: "quando tiver usuários", ok: false },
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
              Segurança & LGPD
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
              Pequeno não é<br />
              desculpa pra<br />
              ser relapso.
            </h2>
            <p style={{ marginTop: 24, fontSize: 15, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 380 }}>
              Não vou mentir certificação que não tenho. Abaixo, o que tá implementado hoje — e o que
              está planejado pra quando houver volume que justifique.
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
  return (
    <section id="fundador" style={{ padding: "120px 24px" }}>
      <div style={{ maxWidth: MAX, margin: "0 auto" }}>
        <div className="fund-grid" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 80, alignItems: "start" }}>
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
              Fundador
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
              Oi, sou o<br />
              <span style={{ color: "var(--brand-magenta)" }}>Marcos.</span>
            </h2>
            <p style={{ marginTop: 28, fontSize: 17, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 520 }}>
              Sou engenheiro de software. Passei os últimos anos construindo coisa pros outros e
              resolvi, finalmente, começar a minha. A Catraca é essa coisa.
            </p>
            <p style={{ marginTop: 20, fontSize: 17, color: "var(--fg-1)", lineHeight: 1.6, maxWidth: 520 }}>
              Escolhi bilheteria de esporte porque é um problema técnico real — picos de tráfego,
              validação offline, antifraude — e ninguém investe em resolver direito pra quem não é
              grande clube. Pretendo passar os próximos dez anos fazendo isso.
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
              <div>&gt; engenheiro_de_software</div>
              <div>&gt; anos_construindo_pros_outros</div>
              <div>&gt; resolvi_começar_o_meu_negócio</div>
              <div style={{ color: "var(--brand-magenta)" }}>&gt; escolhi: bilheteria_esportiva</div>
              <div>&gt; foco: esporte_médio_brasileiro</div>
              <div style={{ color: "var(--fg-2)", marginTop: 10 }}>{"// status atual"}</div>
              <div>&gt; plataforma: construída_e_testada</div>
              <div>&gt; clientes: 0</div>
              <div>&gt; time: 1 (eu)</div>
              <div>&gt; próxima_meta: 3_pilotos_gratuitos</div>
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
              <a
                href={mailto("Catraca · conversa com o fundador")}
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
                Foto em breve · MVP edition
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
              <Mono color="var(--brand-magenta)">Por enquanto</Mono>
              <div style={{ display: "grid", gap: 10, fontSize: 14, color: "var(--fg-1)", marginTop: 12 }}>
                <StatRow l="Fundadores" v="1 (eu)" />
                <StatRow l="Funcionários" v="0" />
                <StatRow l="Plataforma" v="Construída" vColor="var(--success)" />
                <StatRow l="Clientes" v="Zero (por enquanto)" vColor="var(--warn)" last />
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
              Para investidores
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
              Pré-seed.<br />
              R$ 200k–1M.<br />
              <span style={{ color: "var(--brand-magenta)" }}>Honesto.</span>
            </h2>
            <p style={{ marginTop: 24, fontSize: 16, color: "var(--fg-1)", lineHeight: 1.55, maxWidth: 480 }}>
              Quero levantar entre R$ 200 mil e R$ 1 milhão com anjos ou grupo pré-seed. Capital
              suficiente pra 18 meses: eu tempo integral, primeiros pilotos subsidiados, um segundo
              dev quando os primeiros contratos fecharem.
            </p>
            <p style={{ marginTop: 16, fontSize: 14, color: "var(--fg-2)", lineHeight: 1.55, maxWidth: 480 }}>
              Não tenho tração ainda. A aposta é na tese (esporte médio brasileiro mal atendido) +
              na execução (produto construído por alguém que sabe construir).
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
              <a
                href={mailto("Catraca · agendar conversa com investidor")}
                className="btn btn-primary"
                style={{ padding: "14px 22px", height: "auto" }}
              >
                Agendar conversa
              </a>
              <a
                href={mailto("Catraca · me manda o one-pager")}
                className="btn btn-ghost"
                style={{ padding: "14px 22px", height: "auto" }}
              >
                Quero o one-pager
              </a>
            </div>
          </div>

          <div style={{ padding: 24, background: "oklch(0.10 0.008 300)", border: "1px solid var(--line)", borderRadius: 14 }}>
            <Mono>Uso de capital · 18 meses</Mono>
            <UseOfFunds />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
              <KV n="R$ 200k" l="mínimo aceito" />
              <KV n="R$ 1M" l="teto da rodada" />
              <KV n="SAFE" l="instrumento" />
              <KV n="2026" l="fechar rodada" color="var(--brand-magenta)" />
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
  const rows = [
    { l: "Salário fundador (12m)", pct: 35, c: "var(--brand-magenta)" },
    { l: "Primeiro dev (a partir do mês 6)", pct: 25, c: "var(--sport-basquete)" },
    { l: "Pilotos subsidiados", pct: 15, c: "var(--sport-volei)" },
    { l: "Infraestrutura (AWS, Asaas)", pct: 10, c: "var(--sport-futsal)" },
    { l: "Jurídico / contador / DPO", pct: 8, c: "var(--info)" },
    { l: "Reserva", pct: 7, c: "var(--fg-3)" },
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
  const qs = [
    {
      q: "Vocês já rodam em algum clube hoje?",
      a: "Não. A plataforma está construída e testada, mas ainda sem cliente real em produção. É exatamente por isso que os primeiros 3 pilotos são gratuitos — preciso de evento de verdade pra fechar o ciclo.",
    },
    {
      q: "Quem está tocando isso?",
      a: "Sou eu, Marcos Smeets, fundador solo. Engenheiro de software. Se você me mandar email, eu respondo — e vou continuar respondendo enquanto a empresa for pequena. Quando crescer, contrato gente boa.",
    },
    {
      q: "Por que esportes menores e não futebol grande?",
      a: "Porque Brasileirão A já tem quem atenda. NBB, Superliga, Série C/D, LNF não têm — ou têm com produto adaptado de show. É um mercado real, mal servido, onde dá pra começar pequeno e bem.",
    },
    {
      q: "Quanto vão cobrar?",
      a: "Piloto (primeiros 3 jogos): zero. Depois: fee sobre ingresso vendido, tipicamente abaixo do que o clube paga hoje no Sympla/TicketSports. Sem setup, sem mensalidade.",
    },
    {
      q: "Sou investidor — como conversamos?",
      a: `${EMAIL}. Estou abrindo uma rodada pré-seed de R$ 200k a R$ 1M, via SAFE. Mando one-pager e deck no mesmo dia.`,
    },
    {
      q: "E se eu for federação ou liga?",
      a: "Também quero conversar. Federação ajuda a chegar em vários clubes ao mesmo tempo, e isso vale parceria comercial — não só contrato.",
    },
  ];
  const [open, setOpen] = useState(0);
  return (
    <section style={{ padding: "120px 24px", background: "oklch(0.10 0.008 300)" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginBottom: 18 }}>
          Perguntas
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
          Antes de você<br />
          perguntar.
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
          Me manda<br />
          <span style={{ color: "var(--brand-magenta)" }}>um email.</span>
        </h2>
        <p style={{ marginTop: 28, fontSize: 18, color: "var(--fg-1)", lineHeight: 1.5, maxWidth: 560, margin: "28px auto 0" }}>
          Clube de NBB, time de vôlei, federação, investidor, mentor, advisor do mundo de esporte.
          Qualquer um dos acima: {EMAIL}. Eu respondo no mesmo dia.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 40, flexWrap: "wrap" }}>
          <a
            href={mailto("Catraca · olá")}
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
            <Mono color="var(--brand-magenta)">Curtiu? Vem ver o produto</Mono>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(24px, 3vw, 32px)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                marginTop: 8,
              }}
            >
              Voltar pra home do Catraca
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
              Bilheteria decente pro esporte brasileiro que os grandes não atendem. Feita por um
              fundador só, por enquanto.
            </p>
          </div>
          <FooterCol
            t="Para quem"
            items={["Clubes de NBB", "Vôlei / Superliga", "Série C/D", "LNF / Futsal"]}
          />
          <FooterCol
            t="Produto"
            items={[
              { l: "Home do Catraca", href: "/" },
              { l: "Sobre", href: "/sobre" },
              { l: "Roadmap", href: "/roadmap" },
              { l: "Para organizadores", href: "/para-organizadores" },
            ]}
          />
          <FooterCol
            t="Empresa"
            items={[
              { l: "Fundador", href: "#fundador" },
              { l: "Investidores", href: "#investidores" },
              { l: EMAIL, href: mailto("Catraca · contato") },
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
          <div>© 2026 Catraca · Marcos Smeets · São Paulo, BR</div>
          <div style={{ display: "flex", gap: 18 }}>
            <span>v0.1 · pre-launch</span>
            <span style={{ color: "var(--warn)" }}>● buscando primeiros clubes</span>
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
