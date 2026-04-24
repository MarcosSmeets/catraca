/* ============================================================
   CATRACA — Prototype screens (Part 3)
   Meus Ingressos, Ingresso QR, Revenda, Login
   ============================================================ */

/* ============================================================
   SCREEN: MEUS INGRESSOS
   ============================================================ */
function ScreenMyTickets({ onOpenTicket, onNav }) {
  const upcoming = TICKETS.filter(t => t.status === "valido");
  const history = TICKETS.filter(t => t.status === "utilizado");

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
      <div className="t-eyebrow">Sua conta</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 64, textTransform: "uppercase", margin: "10px 0 40px", letterSpacing: "0.02em", fontWeight: 500, lineHeight: 0.95 }}>Meus ingressos</h1>

      <div style={{ display: "grid", gap: 36 }}>
        <div>
          <div className="t-eyebrow" style={{ marginBottom: 16 }}>Próximos eventos</div>
          {upcoming.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", background: "var(--bg-1)", borderRadius: 14, border: "1px dashed var(--line)", color: "var(--fg-2)" }}>
              Nenhum ingresso válido no momento.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {upcoming.map(t => <TicketRow key={t.id} ticket={t} onClick={() => onOpenTicket(t.id)} featured/>)}
            </div>
          )}
        </div>

        <div>
          <div className="t-eyebrow" style={{ marginBottom: 16 }}>Histórico</div>
          <div style={{ display: "grid", gap: 14 }}>
            {history.map(t => <TicketRow key={t.id} ticket={t} onClick={() => onOpenTicket(t.id)}/>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketRow({ ticket, onClick, featured }) {
  const s = SPORTS[ticket.event.sport];
  const SportIcon = Icon[s.icon];
  return (
    <div onClick={onClick}
      style={{
        display: "grid", gridTemplateColumns: "180px 1fr 120px", gap: 0,
        background: "var(--bg-2)",
        border: `1px solid ${featured ? "var(--brand-magenta-border)" : "var(--line)"}`,
        borderRadius: "var(--r-4)",
        overflow: "hidden",
        cursor: "pointer",
        transition: "transform .15s var(--ease), border-color .15s",
        position: "relative",
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; }}>
      <div style={{ position: "relative", aspectRatio: "4/3", background: `linear-gradient(135deg, ${s.soft}, var(--bg-1))` }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}24 0 2px, transparent 2px 14px)` }}/>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: s.color, opacity: 0.28 }}>
          <SportIcon size={80} stroke={1.3}/>
        </div>
        <div style={{ position: "absolute", bottom: 8, left: 8 }}>
          <span className="badge badge-magenta-soft">{ticket.event.league}</span>
        </div>
      </div>
      <div style={{ padding: "18px 22px", borderLeft: "1px solid var(--line)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
          {ticket.status === "valido" && <span className="badge badge-success"><Icon.check size={11}/> Válido</span>}
          {ticket.status === "utilizado" && <span className="badge">Utilizado</span>}
          <SportBadge sport={ticket.event.sport}/>
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.1 }}>
          {ticket.event.home} <span style={{ color: "var(--fg-2)", fontSize: 14 }}>vs</span> {ticket.event.away}
        </div>
        <div style={{ color: "var(--fg-1)", fontSize: 13, marginTop: 6 }}>
          {fmtDate(ticket.event.date)} · {ticket.event.venue}, {ticket.event.city.split(",")[0]}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, auto)", gap: 28, marginTop: 14, fontSize: 12 }}>
          <div><div className="t-eyebrow" style={{ fontSize: 10 }}>Setor</div><div style={{ marginTop: 2, fontWeight: 600 }}>{ticket.setor}</div></div>
          <div><div className="t-eyebrow" style={{ fontSize: 10 }}>Fileira</div><div style={{ marginTop: 2, fontWeight: 600 }}>{ticket.fileira}</div></div>
          <div><div className="t-eyebrow" style={{ fontSize: 10 }}>Assento</div><div style={{ marginTop: 2, fontWeight: 600 }}>{ticket.assento}</div></div>
          <div><div className="t-eyebrow" style={{ fontSize: 10 }}>Valor</div><div style={{ marginTop: 2, fontWeight: 600, fontFamily: "var(--font-mono)" }}>{fmtPrice(ticket.price)}</div></div>
        </div>
      </div>
      <div style={{ borderLeft: "1px dashed var(--line)", display: "grid", placeItems: "center", padding: 18, background: "var(--bg-1)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 72, height: 72, margin: "0 auto", borderRadius: 8,
            background: ticket.status === "valido" ? "white" : "var(--bg-3)",
            opacity: ticket.status === "valido" ? 1 : 0.4,
            display: "grid", placeItems: "center",
          }}>
            <QRGlyph size={60} dark/>
          </div>
          <div style={{ fontSize: 9, color: "var(--fg-2)", marginTop: 8, fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Apresente na entrada</div>
          <div style={{ fontSize: 11, color: "var(--brand-magenta)", marginTop: 2, fontWeight: 600 }}>Ver detalhe</div>
        </div>
      </div>
      {/* Perforations */}
      <div style={{ position: "absolute", left: 180, top: -6, width: 12, height: 12, borderRadius: "50%", background: "var(--bg-0)", border: "1px solid var(--line)" }}/>
      <div style={{ position: "absolute", left: 180, bottom: -6, width: 12, height: 12, borderRadius: "50%", background: "var(--bg-0)", border: "1px solid var(--line)" }}/>
    </div>
  );
}

/* ---------- QR Glyph (pseudo QR) ---------- */
function QRGlyph({ size = 180, dark = false }) {
  const cells = 21;
  const fg = dark ? "#000" : "#fff";
  const bg = "transparent";
  // Deterministic pseudo-pattern
  const pattern = useMemo(() => {
    const p = [];
    for (let r = 0; r < cells; r++) {
      const row = [];
      for (let c = 0; c < cells; c++) {
        const h = (r * 7 + c * 13 + r * c) % 5;
        row.push(h < 2);
      }
      p.push(row);
    }
    // Finder patterns (3 corners)
    const setFinder = (sr, sc) => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const on = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        p[sr + r][sc + c] = on;
      }
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        if (r === 7 || c === 7) {
          const rr = sr + r, cc = sc + c;
          if (rr < cells && cc < cells && rr >= 0 && cc >= 0) p[rr]?.[cc] !== undefined && (p[rr][cc] = false);
        }
      }
    };
    setFinder(0, 0); setFinder(0, cells - 7); setFinder(cells - 7, 0);
    return p;
  }, [cells]);
  const s = size / cells;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
      <rect width={size} height={size} fill={bg}/>
      {pattern.map((row, r) => row.map((on, c) => on ? <rect key={`${r}-${c}`} x={c * s} y={r * s} width={s} height={s} fill={fg}/> : null))}
    </svg>
  );
}

/* ============================================================
   SCREEN: TICKET DETAIL (QR)
   ============================================================ */
function ScreenTicketDetail({ ticketId, onBack }) {
  const ticket = TICKETS.find(t => t.id === ticketId) || TICKETS[0];
  const s = SPORTS[ticket.event.sport];
  const code = `CTR·${ticket.event.id.toUpperCase()}·${ticket.id.slice(3).toUpperCase()}`;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto", padding: "48px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-2)", fontSize: 12, marginBottom: 32, fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
        <a onClick={onBack} style={{ cursor: "pointer" }}>Meus ingressos</a>
        <Icon.chevron size={12}/>
        <span style={{ color: "var(--fg-1)" }}>{ticket.event.title}</span>
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 18 }}>
        <span className="badge badge-magenta-soft">{ticket.event.league}</span>
        {ticket.status === "valido" && <span className="badge badge-success"><Icon.check size={11}/> Válido</span>}
      </div>

      {/* Ticket card — perforated */}
      <div style={{ position: "relative", margin: "0 auto", maxWidth: 440 }}>
        <div style={{
          background: "oklch(0.97 0.004 300)",
          color: "oklch(0.16 0.006 300)",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 20px 60px oklch(0 0 0 / 0.5), 0 4px 12px oklch(0 0 0 / 0.4)",
          fontFamily: "var(--font-sans)",
        }}>
          <div style={{ background: s.color, color: "oklch(0.15 0 0)", padding: "14px 24px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.15 0 0)" }}/>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700 }}>Ingresso Premium · {SPORTS[ticket.event.sport].label}</span>
          </div>

          <div style={{ padding: "28px 24px 24px", textAlign: "center" }}>
            {/* Logo */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <svg width="20" height="20" viewBox="0 0 32 32">
                <rect x="14" y="22" width="4" height="8" rx="1.5" fill="oklch(0.15 0 0)"/>
                <circle cx="16" cy="16" r="3" fill="oklch(0.58 0.22 5)"/>
                <rect x="15" y="4" width="2" height="9" rx="1" fill="oklch(0.15 0 0)"/>
                <rect x="15" y="4" width="2" height="9" rx="1" fill="oklch(0.15 0 0)" transform="rotate(120 16 16)"/>
                <rect x="15" y="4" width="2" height="9" rx="1" fill="oklch(0.15 0 0)" transform="rotate(240 16 16)"/>
              </svg>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 14, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700 }}>Catraca</span>
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1, marginTop: 14 }}>
              {ticket.event.home}
            </div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "oklch(0.45 0 0)", marginTop: 4 }}>vs</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1, marginTop: 4 }}>
              {ticket.event.away}
            </div>

            <div style={{ margin: "20px 0 18px", fontSize: 13, color: "oklch(0.35 0 0)" }}>
              {fmtDate(ticket.event.date)}<br/>
              <span style={{ fontWeight: 600, color: "oklch(0.16 0 0)" }}>{ticket.event.venue}</span>
            </div>

            {/* perforation */}
            <div style={{ height: 16, background: "repeating-linear-gradient(90deg, oklch(0.8 0 0) 0 6px, transparent 6px 12px)", margin: "0 -24px 22px", position: "relative" }}>
              <div style={{ position: "absolute", left: -10, top: -4, width: 24, height: 24, borderRadius: "50%", background: "var(--bg-0)" }}/>
              <div style={{ position: "absolute", right: -10, top: -4, width: 24, height: 24, borderRadius: "50%", background: "var(--bg-0)" }}/>
            </div>

            {/* QR */}
            <div style={{ display: "inline-block", padding: 12, background: "white", borderRadius: 8, border: "1px solid oklch(0.9 0 0)" }}>
              <QRGlyph size={200} dark/>
            </div>

            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "oklch(0.5 0 0)", marginTop: 14, letterSpacing: "0.14em" }}>{code}</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 20, padding: "16px 0 0", borderTop: "1px dashed oklch(0.85 0 0)" }}>
              <div>
                <div style={{ fontSize: 9, color: "oklch(0.45 0 0)", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700 }}>Setor</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, marginTop: 2 }}>{ticket.setor}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, color: "oklch(0.45 0 0)", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700 }}>Fileira</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, marginTop: 2 }}>{ticket.fileira}</div>
              </div>
              <div>
                <div style={{ fontSize: 9, color: "oklch(0.45 0 0)", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700 }}>Assento</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 17, marginTop: 2 }}>{ticket.assento}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details below */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 40 }}>
        <div className="card" style={{ padding: 20 }}>
          <div className="t-eyebrow">Valor pago</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 28, marginTop: 4 }}>{fmtPrice(ticket.price)}</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div className="t-eyebrow">Comprado em</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 20, marginTop: 4 }}>{fmtDate(ticket.purchasedAt)}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="btn btn-secondary"><Icon.share size={16}/> Compartilhar</button>
        <button className="btn btn-secondary"><Icon.refresh size={16}/> Anunciar na revenda</button>
      </div>
    </div>
  );
}

/* ============================================================
   SCREEN: REVENDA
   ============================================================ */
function ScreenResale({ onOpenEvent }) {
  return (
    <div style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px 96px" }}>
      <div className="t-eyebrow">Marketplace entre torcedores</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 64, textTransform: "uppercase", margin: "10px 0 8px", letterSpacing: "0.02em", fontWeight: 500, lineHeight: 0.95 }}>Revenda</h1>
      <p style={{ color: "var(--fg-1)", fontSize: 15, maxWidth: 640, margin: 0, lineHeight: 1.5 }}>
        Ingressos anunciados por titulares. O pagamento é processado pela Catraca via Stripe;
        o repasse ao vendedor é tratado pela plataforma — zero atrito, zero risco.
      </p>

      {/* Trust strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 32, marginBottom: 48 }}>
        {[
          { i: "shield", t: "Pagamento verificado", d: "Processado via Stripe. Disputa protegida." },
          { i: "refresh", t: "QR reemitido", d: "Código velho desativado automaticamente." },
          { i: "tag", t: "Preço justo", d: "Alerta quando acima de 2× valor original." },
        ].map((x, i) => {
          const I = Icon[x.i];
          return (
            <div key={i} className="card" style={{ padding: 20, display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--brand-magenta-soft)", color: "var(--brand-magenta)", display: "grid", placeItems: "center", flexShrink: 0 }}><I size={20}/></div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{x.t}</div>
                <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>{x.d}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", marginBottom: 18 }}>
        <div className="t-mono" style={{ color: "var(--fg-1)", fontSize: 13 }}>{RESALES.length} anúncios ativos</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          <select className="select" style={{ width: "auto", height: 36, fontSize: 13 }}>
            <option>Todos os esportes</option>
            <option>Futebol</option><option>Basquete</option><option>Vôlei</option><option>Futsal</option>
          </select>
          <select className="select" style={{ width: "auto", height: 36, fontSize: 13 }}>
            <option>Ordenar: menor preço</option>
            <option>Ordenar: data do evento</option>
            <option>Ordenar: mais recentes</option>
          </select>
        </div>
      </div>

      {/* Resale list */}
      <div style={{ display: "grid", gap: 14 }}>
        {RESALES.map(r => {
          const s = SPORTS[r.event.sport];
          const SportIcon = Icon[s.icon];
          const markup = Math.round(((r.price - r.original) / r.original) * 100);
          const markupHigh = markup > 50;
          return (
            <div key={r.id} onClick={() => onOpenEvent(r.event.id)}
              style={{
                display: "grid", gridTemplateColumns: "140px 1fr auto auto auto", gap: 24, alignItems: "center",
                padding: 16, cursor: "pointer",
                background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: "var(--r-4)",
                transition: "transform .15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "var(--line-strong)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "var(--line)"; }}>
              <div style={{ position: "relative", aspectRatio: "4/3", borderRadius: 8, overflow: "hidden", background: `linear-gradient(135deg, ${s.soft}, var(--bg-1))` }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}22 0 2px, transparent 2px 12px)` }}/>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: s.color, opacity: 0.3 }}>
                  <SportIcon size={48} stroke={1.3}/>
                </div>
              </div>
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <SportBadge sport={r.event.sport}/>
                  <span className="badge">{r.event.league}</span>
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 20, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.1 }}>
                  {r.event.title}
                </div>
                <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 4, fontFamily: "var(--font-mono)" }}>
                  {fmtDate(r.event.date)}
                </div>
                <div style={{ color: "var(--fg-1)", fontSize: 13, marginTop: 6 }}>
                  {r.setor} &middot; Fileira {r.fileira} &middot; Assento {r.assento}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="t-eyebrow" style={{ fontSize: 9 }}>Vendedor</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{r.seller}</div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2 }}><Icon.check size={11} style={{ display: "inline", verticalAlign: "middle", color: "var(--success)" }}/> Verificado</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--fg-3)", textDecoration: "line-through", fontFamily: "var(--font-mono)" }}>{fmtPrice(r.original)}</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 26, letterSpacing: "0.02em", marginTop: 2 }}>{fmtPrice(r.price)}</div>
                <div style={{ fontSize: 10, color: markupHigh ? "var(--warn)" : "var(--fg-2)", marginTop: 2, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  +{markup}% markup
                </div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); }}>Comprar</button>
            </div>
          );
        })}
      </div>

      {/* Sell CTA */}
      <div style={{ marginTop: 48, padding: "32px 36px", background: "linear-gradient(135deg, var(--brand-magenta-soft), var(--bg-1))", border: "1px solid var(--brand-magenta-border)", borderRadius: "var(--r-4)", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ flex: 1 }}>
          <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>Não vai ao jogo?</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 32, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 6 }}>Anuncie seu ingresso na revenda</div>
          <div style={{ color: "var(--fg-1)", fontSize: 14, marginTop: 6, lineHeight: 1.5, maxWidth: 560 }}>
            A Catraca cuida do resto: cobra do comprador, gera um novo QR code e repassa o valor por Pix. Você só escolhe o preço.
          </div>
        </div>
        <button className="btn btn-primary btn-lg">Anunciar ingresso</button>
      </div>
    </div>
  );
}

/* ============================================================
   SCREEN: LOGIN
   ============================================================ */
function ScreenLogin({ onLogin }) {
  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
      {/* Left */}
      <div style={{ position: "relative", background: "linear-gradient(180deg, oklch(0.94 0.008 300) 0%, oklch(0.88 0.01 20) 100%)", color: "oklch(0.15 0.006 300)", padding: "64px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(135deg, oklch(0.58 0.22 5 / 0.05) 0 2px, transparent 2px 18px)" }}/>
        <div style={{ position: "absolute", right: -40, bottom: -40, opacity: 0.08 }}>
          <LogoMark size={440} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)"/>
        </div>
        <div style={{ position: "relative" }}>
          <LogoLockup height={30} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)"/>
        </div>
        <div style={{ position: "relative" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 72, textTransform: "uppercase", letterSpacing: "0.01em", margin: 0, lineHeight: 0.9, fontWeight: 500 }}>
            Seu ingresso,<br/>na palma<br/>da mão.
          </h2>
          <p style={{ maxWidth: 420, fontSize: 15, color: "oklch(0.35 0.006 300)", marginTop: 24, lineHeight: 1.5 }}>
            Do Brasileirão à Série D, do NBB à Superliga — ingressos para todos os torcedores,
            de todos os clubes.
          </p>
        </div>
        <div style={{ position: "relative", fontFamily: "var(--font-mono)", fontSize: 10, color: "oklch(0.5 0 0)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
          © 2026 Catraca. Todos os direitos reservados.
        </div>
      </div>

      {/* Right */}
      <div style={{ padding: "96px 96px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ maxWidth: 400 }}>
          <div className="t-eyebrow">Acesso</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 56, textTransform: "uppercase", letterSpacing: "0.02em", fontWeight: 500, margin: "8px 0 8px", lineHeight: 1 }}>Entrar</h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 32px" }}>Bem-vindo de volta. Acesse sua conta.</p>

          <div style={{ display: "grid", gap: 18 }}>
            <div>
              <label className="field-label">E-mail</label>
              <input className="input" placeholder="voce@email.com" type="email"/>
            </div>
            <div>
              <label className="field-label">Senha</label>
              <input className="input" placeholder="••••••••" type="password"/>
              <a style={{ display: "block", textAlign: "right", fontSize: 12, color: "var(--brand-magenta)", marginTop: 8, cursor: "pointer" }}>Esqueci minha senha</a>
            </div>
            <button className="btn btn-primary btn-lg" onClick={onLogin}>Entrar</button>

            <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--fg-3)", fontSize: 11, fontFamily: "var(--font-mono)", letterSpacing: "0.14em", textTransform: "uppercase", margin: "4px 0" }}>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
              ou continue com
              <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button className="btn btn-secondary">Google</button>
              <button className="btn btn-secondary">Apple</button>
            </div>

            <div style={{ textAlign: "center", fontSize: 13, color: "var(--fg-1)", marginTop: 12 }}>
              Não tem uma conta? <a style={{ color: "var(--brand-magenta)", fontWeight: 600, cursor: "pointer" }}>Criar conta</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ScreenMyTickets, ScreenTicketDetail, ScreenResale, ScreenLogin, TicketRow, QRGlyph });
