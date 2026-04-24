/* ============================================================
   CATRACA — Prototype screens (Part 1)
   Home, Explorar, Detalhe, Mapa, Carrinho
   ============================================================ */

/* ---------- SAMPLE DATA ---------- */
const EVENTS = [
  { id: "flaxflu", sport: "futebol", league: "Série A", title: "Flamengo vs Fluminense", home: "Flamengo", away: "Fluminense", venue: "Maracanã", city: "Rio de Janeiro, RJ", date: new Date("2026-04-26T18:30"), priceFrom: 40, capacity: 78838, tags: ["esgotado","classico"], featured: true },
  { id: "cor-pal", sport: "futebol", league: "Série A", title: "Corinthians vs Palmeiras", home: "Corinthians", away: "Palmeiras", venue: "Neo Química Arena", city: "São Paulo, SP", date: new Date("2026-04-26T16:00"), priceFrom: 65, capacity: 49205, tags: ["classico"], featured: false },
  { id: "flam-fra", sport: "basquete", league: "NBB", title: "Flamengo vs Franca", home: "Flamengo", away: "Franca", venue: "Maracanãzinho", city: "Rio de Janeiro, RJ", date: new Date("2026-04-15T20:00"), priceFrom: 40, capacity: 8000, tags: ["decisivo"], featured: false },
  { id: "sada-pra", sport: "volei", league: "Superliga", title: "Sada Cruzeiro vs Praia Clube", home: "Sada Cruzeiro", away: "Praia Clube", venue: "Arena Sada", city: "Contagem, MG", date: new Date("2026-05-04T19:00"), priceFrom: 25, capacity: 5200, tags: [], featured: false },
  { id: "mag-cor", sport: "futsal", league: "LNF", title: "Magnus vs Corinthians", home: "Magnus", away: "Corinthians", venue: "Ginásio do Sesi", city: "Sorocaba, SP", date: new Date("2026-05-02T20:30"), priceFrom: 30, capacity: 3500, tags: [], featured: false },
  { id: "atl-gre", sport: "futebol", league: "Série A", title: "Athletico PR vs Grêmio", home: "Athletico PR", away: "Grêmio", venue: "Arena da Baixada", city: "Curitiba, PR", date: new Date("2026-05-03T16:00"), priceFrom: 40, capacity: 42372, tags: [], featured: false },
  { id: "min-mac", sport: "volei", league: "Superliga", title: "Minas vs Maccabi", home: "Minas", away: "Maccabi", venue: "Arena UniBH", city: "Belo Horizonte, MG", date: new Date("2026-05-10T18:00"), priceFrom: 30, capacity: 4000, tags: [], featured: false },
  { id: "pau-bau", sport: "basquete", league: "NBB", title: "Paulistano vs Bauru", home: "Paulistano", away: "Bauru", venue: "Clube Paulistano", city: "São Paulo, SP", date: new Date("2026-05-06T20:00"), priceFrom: 35, capacity: 3200, tags: [], featured: false },
];

const TICKETS = [
  { id: "tk-1", event: EVENTS[5], status: "valido", setor: "Sul", fileira: "A", assento: "5", price: 40, purchasedAt: new Date("2026-04-18T11:25") },
  { id: "tk-2", event: EVENTS[1], status: "utilizado", setor: "Cadeiras Superiores", fileira: "A", assento: "2", price: 65, purchasedAt: new Date("2026-04-10T09:10") },
  { id: "tk-3", event: EVENTS[1], status: "utilizado", setor: "Cadeiras Superiores", fileira: "A", assento: "13", price: 65, purchasedAt: new Date("2026-04-10T09:10") },
  { id: "tk-4", event: EVENTS[3], status: "utilizado", setor: "Geral", fileira: "C", assento: "8", price: 25, purchasedAt: new Date("2026-03-28T14:02") },
];

const RESALES = [
  { id: "rs-1", event: EVENTS[0], setor: "Leste", fileira: "12", assento: "22", price: 180, original: 120, seller: "Carlos M.", postedAt: new Date("2026-04-20T10:00") },
  { id: "rs-2", event: EVENTS[0], setor: "Norte", fileira: "35", assento: "08", price: 220, original: 150, seller: "Marina S.", postedAt: new Date("2026-04-21T18:30") },
  { id: "rs-3", event: EVENTS[1], setor: "Cadeira Vitalícia", fileira: "A", assento: "14", price: 140, original: 85, seller: "Rafael T.", postedAt: new Date("2026-04-19T22:15") },
];

const WEEKDAYS = ["dom","seg","ter","qua","qui","sex","sáb"];
const MONTHS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const fmtDate = (d) => `${WEEKDAYS[d.getDay()]}, ${String(d.getDate()).padStart(2,"0")} de ${MONTHS[d.getMonth()]}. de ${d.getFullYear()}, ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
const fmtShortDate = (d) => `${String(d.getDate()).padStart(2,"0")} ${MONTHS[d.getMonth()]}`.toUpperCase();
const fmtPrice = (n) => `R$ ${n.toFixed(2).replace(".", ",")}`;

Object.assign(window, { EVENTS, TICKETS, RESALES, fmtDate, fmtShortDate, fmtPrice });

/* ============================================================
   SCREEN: HOME
   ============================================================ */
function ScreenHome({ onOpenEvent, onNav }) {
  const featured = EVENTS.find(e => e.featured) || EVENTS[0];
  const sFeat = SPORTS[featured.sport];
  const [filter, setFilter] = useState("todos");
  const list = filter === "todos" ? EVENTS.slice(0, 8) : EVENTS.filter(e => e.sport === filter);

  return (
    <div>
      {/* HERO */}
      <section style={{
        position: "relative",
        minHeight: 620,
        background: `
          radial-gradient(700px 380px at 80% 30%, ${sFeat.color}22, transparent 70%),
          linear-gradient(180deg, var(--bg-0) 0%, var(--bg-1) 100%)
        `,
        overflow: "hidden",
        borderBottom: "1px solid var(--line)",
      }}>
        {/* bg stripes */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `repeating-linear-gradient(135deg, ${sFeat.color}14 0 2px, transparent 2px 22px)`,
          opacity: 0.6,
        }}/>
        {/* giant glyph */}
        <div style={{
          position: "absolute", right: -80, top: 80, opacity: 0.15, color: sFeat.color,
          pointerEvents: "none",
        }}>
          {React.createElement(Icon[sFeat.icon], { size: 540, stroke: 1 })}
        </div>
        {/* content */}
        <div style={{ position: "relative", maxWidth: 1280, margin: "0 auto", padding: "96px 32px 64px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <span className="badge badge-magenta">Em destaque</span>
            <span className="t-eyebrow"><SportBadge sport={featured.sport} variant="dot"/></span>
            <span className="t-eyebrow" style={{ color: "var(--fg-2)" }}>· {featured.league}</span>
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)", fontWeight: 500,
            fontSize: "clamp(80px, 11vw, 160px)",
            lineHeight: 0.88, margin: 0, letterSpacing: "0.01em",
            textTransform: "uppercase",
          }}>
            {featured.home}<br/>
            <span style={{ color: "var(--fg-2)", fontSize: "0.55em", fontWeight: 400 }}>vs</span><br/>
            {featured.away}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 28, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-1)", fontSize: 16 }}>
              <Icon.pin size={18} stroke={1.6}/>
              {featured.venue} · {featured.city}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-1)", fontSize: 16 }}>
              <Icon.calendar size={18} stroke={1.6}/>
              {fmtDate(featured.date)}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 40 }}>
            <button className="btn btn-primary btn-lg" onClick={() => onOpenEvent(featured.id)}>
              Ver ingressos <Icon.arrow size={18}/>
            </button>
            <button className="btn btn-secondary btn-lg">Lembrar-me</button>
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <section style={{ background: "var(--bg-0)", borderBottom: "1px solid var(--line)", position: "sticky", top: 64, zIndex: 10, backdropFilter: "blur(10px)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "14px 32px", display: "flex", alignItems: "center", gap: 8, overflowX: "auto" }}>
          {["todos","futebol","basquete","volei","futsal"].map(k => {
            const active = filter === k;
            const s = SPORTS[k];
            return (
              <button key={k} className="btn btn-sm" onClick={() => setFilter(k)}
                style={{
                  background: active ? (s ? s.soft : "var(--brand-magenta-soft)") : "transparent",
                  color: active ? (s ? s.color : "var(--brand-magenta)") : "var(--fg-1)",
                  border: `1px solid ${active ? (s ? s.color : "var(--brand-magenta-border)") : "var(--line)"}`,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontSize: 11,
                  height: 34,
                }}>
                {k === "todos" ? "Todos os esportes" : SPORTS[k].label}
              </button>
            );
          })}
          <div style={{ flex: 1 }}/>
          <button className="btn btn-ghost btn-sm" style={{ color: "var(--fg-1)", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            <Icon.filter size={14}/> Filtros
          </button>
        </div>
      </section>

      {/* EM ALTA AGORA */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px 24px" }}>
        <div style={{ display: "flex", alignItems: "baseline", marginBottom: 28 }}>
          <div>
            <div className="t-eyebrow">Jogos da semana</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 48, textTransform: "uppercase", margin: "6px 0 0", letterSpacing: "0.02em", fontWeight: 500 }}>Em alta agora</h2>
          </div>
          <a onClick={() => onNav("explorar")} style={{ marginLeft: "auto", color: "var(--brand-magenta)", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
            Ver todos <Icon.chevron size={14}/>
          </a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {list.slice(0, 4).map(ev => <EventCard key={ev.id} event={ev} onClick={() => onOpenEvent(ev.id)}/>)}
        </div>
      </section>

      {/* POR ESPORTE */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "40px 32px 48px" }}>
        <div className="t-eyebrow" style={{ marginBottom: 8 }}>Por esporte</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 48, textTransform: "uppercase", margin: "6px 0 28px", letterSpacing: "0.02em", fontWeight: 500 }}>Escolha sua paixão</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {["futebol","basquete","volei","futsal"].map(k => {
            const s = SPORTS[k];
            const SportIcon = Icon[s.icon];
            const count = EVENTS.filter(e => e.sport === k).length;
            return (
              <a key={k} onClick={() => { setFilter(k); onNav("explorar"); }}
                style={{
                  position: "relative",
                  padding: "28px 24px",
                  background: `linear-gradient(135deg, ${s.soft}, var(--bg-2) 80%)`,
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-4)",
                  overflow: "hidden",
                  cursor: "pointer",
                  minHeight: 180,
                  display: "flex", flexDirection: "column", justifyContent: "space-between",
                  transition: "transform .2s var(--ease), border-color .2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.borderColor = s.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "var(--line)"; }}>
                <div style={{ position: "absolute", right: -20, bottom: -30, color: s.color, opacity: 0.3 }}>
                  <SportIcon size={180} stroke={1.2}/>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 36, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1 }}>{s.label}</div>
                  <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 8, fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    {count} evento{count !== 1 ? "s" : ""} · próximas semanas
                  </div>
                </div>
                <div style={{ color: s.color, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, position: "relative" }}>
                  Explorar <Icon.chevron size={14}/>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* VALUE PROPS */}
      <section style={{ background: "var(--bg-1)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 32px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {[
            { i: "qr", t: "Ingresso digital", d: "Seu QR code chega na hora da compra. Apresente na catraca." },
            { i: "refresh", t: "Revenda segura", d: "Não vai mais? Revenda pela plataforma. Pagamento via Stripe." },
            { i: "shield", t: "Das séries às ligas regionais", d: "Do Brasileirão ao NBB, da Superliga aos campeonatos estaduais." },
          ].map((x, i) => {
            const I = Icon[x.i];
            return (
              <div key={i} style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--brand-magenta-soft)", display: "grid", placeItems: "center", color: "var(--brand-magenta)", flexShrink: 0 }}>
                  <I size={22}/>
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{x.t}</div>
                  <div style={{ color: "var(--fg-1)", fontSize: 14, marginTop: 6, lineHeight: 1.5 }}>{x.d}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ---------- EventCard (shared card) ---------- */
function EventCard({ event, onClick, compact = false }) {
  const s = SPORTS[event.sport];
  const SportIcon = Icon[s.icon];
  const isSoldOut = event.tags.includes("esgotado");
  return (
    <div onClick={onClick}
      style={{
        position: "relative",
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-4)",
        overflow: "hidden",
        cursor: "pointer",
        transition: "transform .2s var(--ease), border-color .2s",
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "var(--line-strong)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "var(--line)"; }}>
      <div style={{
        position: "relative", aspectRatio: compact ? "16/9" : "4/3", overflow: "hidden",
        background: `linear-gradient(135deg, ${s.soft} 0%, var(--bg-1) 100%)`,
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}18 0 2px, transparent 2px 14px)` }}/>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: s.color, opacity: 0.22 }}>
          <SportIcon size={120} stroke={1.2}/>
        </div>
        <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {isSoldOut && <span className="badge badge-danger">Esgotado</span>}
          {event.tags.includes("classico") && <span className="badge badge-magenta-soft">Clássico</span>}
          {event.tags.includes("decisivo") && <span className="badge badge-warn">Decisivo</span>}
        </div>
        <div style={{ position: "absolute", right: 12, bottom: 12, background: "oklch(0 0 0 / 0.6)", backdropFilter: "blur(6px)", padding: "6px 10px", borderRadius: 8, fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-0)", letterSpacing: "0.04em" }}>
          {fmtShortDate(event.date)} · {String(event.date.getHours()).padStart(2,"0")}:{String(event.date.getMinutes()).padStart(2,"0")}
        </div>
      </div>
      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--fg-2)" }}>
          <SportBadge sport={event.sport}/>
          <span style={{ color: "var(--fg-3)" }}>·</span>
          {event.league} · {event.city.split(",")[0]}
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", margin: "8px 0 6px", lineHeight: 1.05 }}>
          {event.home} <span style={{ color: "var(--fg-2)", fontSize: 15 }}>vs</span> {event.away}
        </div>
        <div style={{ fontSize: 13, color: "var(--fg-1)", display: "flex", alignItems: "center", gap: 6 }}>
          <Icon.pin size={13} stroke={1.6}/> {event.venue}
        </div>
      </div>
      <div style={{ borderTop: "1px solid var(--line)", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 18, letterSpacing: "0.02em" }}>
          <span style={{ fontSize: 10, color: "var(--fg-2)", fontFamily: "var(--font-sans)", letterSpacing: "0.08em", textTransform: "uppercase", marginRight: 6 }}>a partir de</span>
          {fmtPrice(event.priceFrom)}
        </div>
        {isSoldOut ? (
          <div style={{ color: "var(--fg-2)", fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>Revenda →</div>
        ) : (
          <div style={{ color: "var(--brand-magenta)", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>Ver <Icon.chevron size={14}/></div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { ScreenHome, EventCard });
