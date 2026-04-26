/* ============================================================
   CATRACA — Prototype screens (Part 2)
   Explorar, Detalhe, Mapa, Carrinho
   ============================================================ */

/* ============================================================
   SCREEN: EXPLORAR
   ============================================================ */
function ScreenExplorar({ onOpenEvent }) {
  const [sport, setSport] = useState("todos");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Data");
  const [league, setLeague] = useState("Todas as ligas");
  const [city, setCity] = useState("Todas as cidades");

  const list = EVENTS.filter(e =>
    (sport === "todos" || e.sport === sport) &&
    (query === "" || e.title.toLowerCase().includes(query.toLowerCase()) || e.venue.toLowerCase().includes(query.toLowerCase()) || e.city.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 32px 96px" }}>
      <div className="t-eyebrow">Marketplace</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 64, textTransform: "uppercase", margin: "10px 0 8px", letterSpacing: "0.02em", fontWeight: 500, lineHeight: 0.95 }}>Explorar eventos</h1>
      <p style={{ color: "var(--fg-1)", fontSize: 15, maxWidth: 520, margin: 0 }}>
        Todos os ingressos do Catraca em um lugar. Filtre por esporte, cidade, liga ou data.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32, marginTop: 48 }}>
        {/* FILTERS */}
        <aside>
          <div style={{ display: "grid", gap: 22 }}>
            <div>
              <label className="field-label">Busca</label>
              <div style={{ position: "relative" }}>
                <Icon.search size={16} style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-2)" }}/>
                <input className="input" placeholder="Time, cidade, torneio…" value={query} onChange={e => setQuery(e.target.value)} style={{ paddingLeft: 40 }}/>
              </div>
            </div>

            <div>
              <label className="field-label">Esporte</label>
              <div style={{ display: "grid", gap: 6 }}>
                {[["todos","Todos os esportes"],["futebol","Futebol"],["basquete","Basquete"],["volei","Vôlei"],["futsal","Futsal"]].map(([k, l]) => {
                  const active = sport === k;
                  const s = SPORTS[k];
                  return (
                    <button key={k} onClick={() => setSport(k)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "10px 14px",
                        background: active ? "var(--bg-3)" : "transparent",
                        border: `1px solid ${active ? "var(--line-strong)" : "var(--line)"}`,
                        borderRadius: 10,
                        color: "var(--fg-0)",
                        fontSize: 13,
                        fontWeight: active ? 600 : 500,
                        cursor: "pointer",
                        textAlign: "left",
                      }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {s && <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }}/>}
                        {!s && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--fg-2)" }}/>}
                        {l}
                      </span>
                      <span style={{ color: "var(--fg-2)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                        {k === "todos" ? EVENTS.length : EVENTS.filter(e => e.sport === k).length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="field-label">Liga / Campeonato</label>
              <select className="select" value={league} onChange={e => setLeague(e.target.value)}>
                <option>Todas as ligas</option>
                <option>Brasileirão Série A</option>
                <option>Brasileirão Série B/C/D</option>
                <option>NBB</option>
                <option>Superliga de Vôlei</option>
                <option>Liga Nacional de Futsal</option>
                <option>Estaduais</option>
              </select>
            </div>

            <div>
              <label className="field-label">Cidade</label>
              <select className="select" value={city} onChange={e => setCity(e.target.value)}>
                <option>Todas as cidades</option>
                <option>Rio de Janeiro, RJ</option>
                <option>São Paulo, SP</option>
                <option>Belo Horizonte, MG</option>
                <option>Curitiba, PR</option>
                <option>Contagem, MG</option>
                <option>Sorocaba, SP</option>
              </select>
            </div>

            <div>
              <label className="field-label">Período</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ background: "var(--bg-1)", border: "1px solid var(--brand-magenta-border)", borderRadius: 10, padding: "10px 12px", boxShadow: "0 0 0 3px var(--brand-magenta-soft)" }}>
                  <div style={{ fontSize: 10, color: "var(--fg-2)", letterSpacing: "0.08em", textTransform: "uppercase" }}>De</div>
                  <div className="t-mono" style={{ fontSize: 13, marginTop: 2 }}>22/04/2026</div>
                </div>
                <div style={{ background: "var(--bg-1)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 10, color: "var(--fg-2)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Até</div>
                  <div className="t-mono" style={{ fontSize: 13, marginTop: 2 }}>30/04/2026</div>
                </div>
              </div>

              <MiniCalendar/>
            </div>

            <button className="btn btn-secondary btn-sm" onClick={() => { setSport("todos"); setQuery(""); setLeague("Todas as ligas"); setCity("Todas as cidades"); }}>
              Limpar filtros
            </button>
          </div>
        </aside>

        {/* RESULTS */}
        <div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 24 }}>
            <div className="t-mono" style={{ color: "var(--fg-1)", fontSize: 13 }}>
              {list.length} evento{list.length !== 1 ? "s" : ""} encontrado{list.length !== 1 ? "s" : ""}
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
              <span className="t-eyebrow">Ordenar por</span>
              <select className="select" style={{ width: "auto", height: 36, fontSize: 13 }} value={sort} onChange={e => setSort(e.target.value)}>
                <option>Data</option>
                <option>Preço (menor)</option>
                <option>Preço (maior)</option>
                <option>Popularidade</option>
              </select>
            </div>
          </div>

          {list.length === 0 ? (
            <div style={{ padding: 64, textAlign: "center", color: "var(--fg-2)", background: "var(--bg-1)", borderRadius: 16, border: "1px dashed var(--line)" }}>
              Nenhum evento encontrado com esses filtros.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
              {list.map(ev => <EventCard key={ev.id} event={ev} onClick={() => onOpenEvent(ev.id)}/>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniCalendar() {
  const selected = [22, 30];
  const days = ["s","t","q","q","s","s","d"];
  const cells = [
    [null,null,null,1,2,3,4],
    [5,6,7,8,9,10,11],
    [12,13,14,15,16,17,18],
    [19,20,21,22,23,24,25],
    [26,27,28,29,30,null,null],
  ];
  return (
    <div style={{ marginTop: 14, background: "var(--bg-1)", border: "1px solid var(--line)", borderRadius: 12, padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <button className="btn btn-ghost btn-sm" style={{ padding: "0 8px", height: 28 }}><Icon.chevron size={14} style={{ transform: "rotate(180deg)" }}/></button>
        <div className="t-mono" style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase" }}>Abril 2026</div>
        <button className="btn btn-ghost btn-sm" style={{ padding: "0 8px", height: 28 }}><Icon.chevron size={14}/></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center" }}>
        {days.map((d, i) => <div key={i} style={{ fontSize: 10, color: "var(--fg-3)", padding: "4px 0", fontFamily: "var(--font-mono)" }}>{d}</div>)}
        {cells.flat().map((n, i) => {
          const isSel = n && selected.includes(n);
          return (
            <div key={i} style={{
              height: 26, display: "grid", placeItems: "center",
              fontSize: 11, fontFamily: "var(--font-mono)",
              color: !n ? "transparent" : isSel ? "white" : "var(--fg-1)",
              background: isSel ? "var(--brand-magenta)" : "transparent",
              borderRadius: "50%",
              cursor: n ? "pointer" : "default",
            }}>{n ?? "."}</div>
          );
        })}
      </div>
      <div style={{ fontSize: 10, color: "var(--fg-3)", textAlign: "center", marginTop: 10, fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
        Clique para escolher as datas
      </div>
    </div>
  );
}

/* ============================================================
   SCREEN: EVENT DETAIL
   ============================================================ */
function ScreenEventDetail({ eventId, onBack, onAddToCart }) {
  const event = EVENTS.find(e => e.id === eventId) || EVENTS[0];
  const s = SPORTS[event.sport];
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [selectedSector, setSelectedSector] = useState(null);
  const isSoldOut = event.tags.includes("esgotado");

  const resales = RESALES.filter(r => r.event.id === event.id);

  return (
    <div>
      {/* HERO */}
      <section style={{
        position: "relative",
        minHeight: 360,
        background: `linear-gradient(180deg, ${s.soft} 0%, var(--bg-0) 100%)`,
        borderBottom: "1px solid var(--line)",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}14 0 2px, transparent 2px 18px)` }}/>
        <div style={{ position: "absolute", right: -60, top: 40, color: s.color, opacity: 0.18 }}>
          {React.createElement(Icon[s.icon], { size: 380, stroke: 1 })}
        </div>
        <div style={{ position: "relative", maxWidth: 1280, margin: "0 auto", padding: "32px 32px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-2)", fontSize: 12, marginBottom: 24, fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
            <a onClick={onBack} style={{ cursor: "pointer" }}>Início</a>
            <Icon.chevron size={12}/>
            <a style={{ cursor: "pointer" }}>Explorar</a>
            <Icon.chevron size={12}/>
            <span style={{ color: "var(--fg-1)" }}>{event.title}</span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            <SportBadge sport={event.sport}/>
            {event.tags.includes("esgotado") && <span className="badge badge-danger">Esgotado</span>}
            {event.tags.includes("classico") && <span className="badge badge-magenta-soft">Clássico</span>}
            {event.tags.includes("decisivo") && <span className="badge badge-warn">Decisivo</span>}
            <span className="badge">{event.league}</span>
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 80, textTransform: "uppercase", margin: 0, letterSpacing: "0.01em", fontWeight: 500, lineHeight: 0.9 }}>
            {event.home}
          </h1>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 48, color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.02em", fontWeight: 400, lineHeight: 1.1, marginTop: 4 }}>
            vs {event.away}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 24, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-1)", fontSize: 15 }}>
              <Icon.calendar size={16} stroke={1.6}/> {fmtDate(event.date)}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--fg-1)", fontSize: 15 }}>
              <Icon.pin size={16} stroke={1.6}/> {event.venue} · {event.city}
            </div>
            <button className="btn btn-ghost btn-sm" style={{ color: "var(--fg-1)" }}>
              <Icon.share size={15}/> Compartilhar
            </button>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "48px 32px 80px", display: "grid", gridTemplateColumns: "1fr 360px", gap: 32 }}>
        <div style={{ display: "grid", gap: 24 }}>
          {/* Venue card */}
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ position: "relative", aspectRatio: "21/6", background: `linear-gradient(135deg, ${s.soft}, var(--bg-1))`, overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}14 0 2px, transparent 2px 14px)` }}/>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: s.color, opacity: 0.2 }}>
                <Icon.pin size={120} stroke={1.2}/>
              </div>
              <div style={{ position: "absolute", left: 20, bottom: 20 }}>
                <div className="t-eyebrow" style={{ color: "oklch(1 0 0 / 0.7)" }}>Arena</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 36, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 4 }}>{event.venue}</div>
                <div style={{ color: "var(--fg-1)", fontSize: 13 }}>{event.city}</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", borderTop: "1px solid var(--line)" }}>
              <div style={{ padding: "18px 24px", borderRight: "1px solid var(--line)" }}>
                <div className="t-eyebrow">Capacidade</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 28, marginTop: 4 }}>{event.capacity.toLocaleString("pt-BR")}</div>
              </div>
              <div style={{ padding: "18px 24px", borderRight: "1px solid var(--line)" }}>
                <div className="t-eyebrow">Cidade</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 28, marginTop: 4 }}>{event.city.split(",")[0]}</div>
              </div>
              <div style={{ padding: "18px 24px" }}>
                <div className="t-eyebrow">Fotos</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 28, marginTop: 4 }}>12</div>
              </div>
            </div>
          </div>

          {/* Info accordion */}
          <div className="card" style={{ padding: "18px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
              <div>
                <div className="t-eyebrow">Detalhes</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 2 }}>Informações e regulamento</div>
              </div>
              <Icon.chevronDown size={18} style={{ marginLeft: "auto", color: "var(--fg-2)" }}/>
            </div>
            <div style={{ fontSize: 14, color: "var(--fg-1)", lineHeight: 1.6, marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
              <p style={{ margin: "0 0 10px" }}>Abertura dos portões: 2h antes do jogo. Apresente seu QR code na catraca — tela ou impresso. Proibida a entrada com garrafas, instrumentos ou materiais perigosos.</p>
              <p style={{ margin: "0 0 10px" }}>Menores de 12 anos não pagam se acompanhados. Crianças entre 12 e 17 anos têm meia entrada com documento.</p>
              <p style={{ margin: 0 }}>Em caso de cancelamento do jogo, o reembolso é automático em até 7 dias úteis.</p>
            </div>
          </div>

          {/* Seat map */}
          <div className="card">
            <div style={{ padding: "18px 24px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center" }}>
              <div>
                <div className="t-eyebrow">Escolha seus assentos</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 2 }}>Mapa da arena</div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center", fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--fg-2)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-available)", borderRadius: 2 }}/>Disponível</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-premium)", borderRadius: 2 }}/>Premium</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-selected)", borderRadius: 2 }}/>Selecionado</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-unavailable)", borderRadius: 2 }}/>Indisponível</span>
              </div>
            </div>

            {event.sport === "basquete" || event.sport === "volei" || event.sport === "futsal" ? (
              <BasketballSeatMap selected={selectedSector} onSelect={setSelectedSector} selectedSeat={selectedSeat} onSelectSeat={setSelectedSeat}/>
            ) : (
              <FootballSeatMap selected={selectedSector} onSelect={setSelectedSector} selectedSeat={selectedSeat} onSelectSeat={setSelectedSeat} isSoldOut={isSoldOut}/>
            )}
          </div>

          {/* Resales */}
          <div className="card">
            <div style={{ padding: "18px 24px", borderBottom: "1px solid var(--line)" }}>
              <div className="t-eyebrow">Torcedores</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 2 }}>Revenda</div>
              <div style={{ color: "var(--fg-2)", fontSize: 13, marginTop: 4 }}>
                {resales.length > 0 ? `${resales.length} ingresso${resales.length !== 1 ? "s" : ""} anunciado${resales.length !== 1 ? "s" : ""} por torcedores.` : "Nenhum ingresso anunciado na revenda por enquanto."}
              </div>
            </div>
            {resales.length > 0 && (
              <div>
                {resales.map(r => (
                  <div key={r.id} style={{ padding: "16px 24px", borderBottom: "1px solid var(--line)", display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: 24, alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{r.setor}</div>
                      <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 2 }}>Fileira {r.fileira} · Assento {r.assento} · por {r.seller}</div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--fg-2)", textDecoration: "line-through" }}>{fmtPrice(r.original)}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "var(--brand-magenta)", letterSpacing: "0.02em" }}>{fmtPrice(r.price)}</div>
                    <button className="btn btn-secondary btn-sm">Comprar</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <aside style={{ position: "sticky", top: 96, alignSelf: "flex-start" }}>
          <div className="card" style={{ padding: 24 }}>
            <div className="t-eyebrow" style={{ marginBottom: 12 }}>Resumo do pedido</div>
            {selectedSeat ? (
              <>
                <div style={{ padding: "14px 16px", background: "var(--bg-3)", borderRadius: 12, marginBottom: 16 }}>
                  <div className="t-mono" style={{ fontSize: 11, color: "var(--fg-2)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Seu assento</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 4 }}>{selectedSeat.setor}</div>
                  <div style={{ fontSize: 13, color: "var(--fg-1)" }}>Fileira {selectedSeat.fileira} · Assento {selectedSeat.assento}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    <span className="t-eyebrow">Preço</span>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: 26 }}>{fmtPrice(selectedSeat.price)}</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={() => onAddToCart(selectedSeat)}>
                  <Icon.ticket size={18}/> Adicionar ao carrinho
                </button>
              </>
            ) : (
              <>
                <div style={{ color: "var(--fg-1)", fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
                  {isSoldOut ? "Este evento está esgotado. Confira a revenda abaixo." : "Selecione um ou mais assentos no mapa ao lado."}
                </div>
                <button className="btn btn-primary btn-lg is-disabled" style={{ width: "100%" }} disabled>
                  {isSoldOut ? "Esgotado" : "Selecione um assento"}
                </button>
              </>
            )}
            <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
              Seus assentos serão reservados por 10 minutos após adicionar ao carrinho.
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <a onClick={onBack} style={{ color: "var(--brand-magenta)", fontSize: 13, cursor: "pointer" }}>← Ver outros eventos</a>
          </div>
        </aside>
      </section>
    </div>
  );
}

/* ---------- FOOTBALL SEAT MAP (stadium sectors) ---------- */
function FootballSeatMap({ selected, onSelect, selectedSeat, onSelectSeat, isSoldOut }) {
  const sectors = [
    { id: "norte", label: "Norte", price: 40, available: 1200, top: 8, left: 38, width: 24, height: 18, color: "var(--seat-available)" },
    { id: "sul", label: "Sul", price: 40, available: 800, top: 72, left: 38, width: 24, height: 18, color: "var(--seat-available)" },
    { id: "leste-prem", label: "Leste Premium", price: 180, available: 60, top: 30, left: 68, width: 22, height: 32, color: "var(--seat-premium)" },
    { id: "oeste-prem", label: "Oeste Premium", price: 180, available: 40, top: 30, left: 10, width: 22, height: 32, color: "var(--seat-premium)" },
    { id: "cadeiras", label: "Cadeiras Superiores", price: 65, available: 2300, top: 30, left: 32, width: 36, height: 32, color: "var(--seat-available)" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ position: "relative", aspectRatio: "3/2", background: "var(--bg-0)", borderRadius: 14, overflow: "hidden", border: "1px solid var(--line)" }}>
        {/* field */}
        <div style={{ position: "absolute", top: "30%", left: "32%", width: "36%", height: "32%", background: "oklch(0.45 0.12 145)", borderRadius: 4, border: "2px solid oklch(0.65 0.08 145)", display: "grid", placeItems: "center", boxShadow: "inset 0 0 40px oklch(0 0 0 / 0.5)" }}>
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "oklch(0.65 0.08 145)" }}/>
          <div style={{ width: 36, height: 36, borderRadius: "50%", border: "1.5px solid oklch(0.65 0.08 145)" }}/>
        </div>
        {sectors.map(sec => {
          const isSel = selected?.id === sec.id;
          return (
            <div key={sec.id} onClick={() => !isSoldOut && onSelect(sec)}
              style={{
                position: "absolute",
                top: sec.top + "%", left: sec.left + "%", width: sec.width + "%", height: sec.height + "%",
                background: isSoldOut ? "var(--seat-unavailable)" : (isSel ? "var(--brand-magenta)" : sec.color),
                borderRadius: 6,
                cursor: isSoldOut ? "not-allowed" : "pointer",
                display: "grid", placeItems: "center",
                transition: "all .2s",
                opacity: isSoldOut ? 0.5 : 1,
                boxShadow: isSel ? "0 0 0 2px oklch(1 0 0 / 0.4), 0 8px 20px oklch(0.64 0.22 5 / 0.4)" : "inset 0 -3px 0 oklch(0 0 0 / 0.2)",
              }}>
              <div style={{ textAlign: "center", padding: 6 }}>
                <div style={{
                  fontFamily: "var(--font-display)", fontSize: 14, textTransform: "uppercase", letterSpacing: "0.04em",
                  color: "oklch(0.15 0 0)", fontWeight: 600,
                }}>{sec.label}</div>
                <div style={{ display: "inline-block", marginTop: 4, padding: "2px 8px", background: "oklch(0.15 0 0)", borderRadius: 10, color: "white", fontSize: 11, fontFamily: "var(--font-mono)" }}>
                  {fmtPrice(sec.price)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sector detail when selected */}
      {selected && !isSoldOut && (
        <div style={{ marginTop: 20, padding: 20, background: "var(--bg-3)", borderRadius: 14, border: "1px solid var(--line-strong)" }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div className="t-eyebrow">Setor selecionado</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 26, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 2 }}>{selected.label}</div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div className="t-eyebrow">A partir de</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 26, marginTop: 2 }}>{fmtPrice(selected.price)}</div>
            </div>
          </div>
          <SeatGrid sectorLabel={selected.label} price={selected.price} selectedSeat={selectedSeat} onSelectSeat={onSelectSeat}/>
        </div>
      )}
    </div>
  );
}

/* ---------- BASKETBALL / COURT SEAT MAP (isometric) ---------- */
function BasketballSeatMap({ selected, onSelect, selectedSeat, onSelectSeat }) {
  const sectors = [
    { id: "norte", label: "Norte", price: 40, color: "var(--seat-available)", points: "20,80 80,80 80,95 20,95" },
    { id: "sul",   label: "Sul",   price: 40, color: "var(--seat-available)", points: "20,5 80,5 80,20 20,20" },
    { id: "leste-p", label: "Leste Premium", price: 180, color: "var(--seat-premium)", points: "80,20 95,20 95,80 80,80" },
    { id: "oeste-p", label: "Oeste Premium", price: 180, color: "var(--seat-premium)", points: "5,20 20,20 20,80 5,80" },
    { id: "cadeiras", label: "Cadeiras Premium", price: 65, color: "var(--seat-available)", points: "20,20 80,20 80,50 20,50" },
    { id: "lente",    label: "Lente Premium",    price: 180, color: "var(--seat-premium)", points: "50,50 80,50 80,80 50,80" },
    { id: "amor",     label: "O Amor é Azul",    price: 65, color: "var(--seat-available)", points: "20,50 50,50 50,80 20,80" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ position: "relative", aspectRatio: "3/2.2", background: "var(--bg-0)", borderRadius: 14, overflow: "hidden", border: "1px solid var(--line)", display: "grid", placeItems: "center" }}>
        <svg viewBox="0 0 100 100" style={{ width: "90%", height: "90%" }} preserveAspectRatio="xMidYMid meet">
          {/* court */}
          <rect x="20" y="20" width="60" height="60" fill="oklch(0.5 0.12 50)" stroke="oklch(0.7 0.1 50)" strokeWidth="0.4"/>
          <line x1="50" y1="20" x2="50" y2="80" stroke="oklch(0.7 0.1 50)" strokeWidth="0.4"/>
          <circle cx="50" cy="50" r="6" fill="none" stroke="oklch(0.7 0.1 50)" strokeWidth="0.4"/>
          <circle cx="30" cy="50" r="4" fill="none" stroke="oklch(0.7 0.1 50)" strokeWidth="0.4"/>
          <circle cx="70" cy="50" r="4" fill="none" stroke="oklch(0.7 0.1 50)" strokeWidth="0.4"/>
          <text x="50" y="52" textAnchor="middle" fontSize="3" fill="oklch(0.7 0.1 50 / 0.6)" fontFamily="var(--font-display)" style={{ letterSpacing: 0.2 }}>O AMOR É</text>

          {/* sectors */}
          {sectors.map(sec => {
            const isSel = selected?.id === sec.id;
            return (
              <g key={sec.id} onClick={() => onSelect(sec)} style={{ cursor: "pointer" }}>
                <polygon points={sec.points}
                  fill={isSel ? "var(--brand-magenta)" : sec.color}
                  stroke="oklch(0.15 0 0)" strokeWidth="0.3"
                  opacity={isSel ? 1 : 0.92}/>
              </g>
            );
          })}

          {/* labels */}
          {sectors.map(sec => {
            const pts = sec.points.split(" ").map(p => p.split(",").map(Number));
            const cx = pts.reduce((a,[x]) => a+x, 0) / pts.length;
            const cy = pts.reduce((a,[,y]) => a+y, 0) / pts.length;
            return (
              <g key={sec.id + "-l"} style={{ pointerEvents: "none" }}>
                <rect x={cx-10} y={cy-2.5} width="20" height="5" rx="2.5" fill="oklch(0.15 0 0)"/>
                <text x={cx} y={cy+1.5} textAnchor="middle" fontSize="2.6" fill="white" fontFamily="var(--font-mono)" fontWeight="600">{fmtPrice(sec.price)}</text>
                <text x={cx} y={cy+5.5} textAnchor="middle" fontSize="1.8" fill="oklch(0.15 0 0)" fontFamily="var(--font-display)" style={{ letterSpacing: 0.1, textTransform: "uppercase" }}>{sec.label.toUpperCase()}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div style={{ marginTop: 20, padding: 20, background: "var(--bg-3)", borderRadius: 14, border: "1px solid var(--line-strong)" }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div className="t-eyebrow">Setor selecionado</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 26, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 2 }}>{selected.label}</div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div className="t-eyebrow">A partir de</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 26, marginTop: 2 }}>{fmtPrice(selected.price)}</div>
            </div>
          </div>
          <SeatGrid sectorLabel={selected.label} price={selected.price} selectedSeat={selectedSeat} onSelectSeat={onSelectSeat}/>
        </div>
      )}
    </div>
  );
}

/* ---------- SEAT GRID (detailed) ---------- */
function SeatGrid({ sectorLabel, price, selectedSeat, onSelectSeat }) {
  // 8 rows x 18 cols
  const rows = 8;
  const cols = 18;
  const unavailable = new Set(["0-5","0-6","1-2","1-11","2-8","3-14","4-3","5-0","5-1","6-6","6-7","7-12","7-13","3-9","4-15","2-1"]);
  const current = selectedSeat ? `${selectedSeat._r}-${selectedSeat._c}` : null;

  return (
    <div>
      <div style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", color: "var(--fg-2)", textTransform: "uppercase", marginBottom: 10, padding: "8px 0", background: "oklch(0.5 0.12 50)", borderRadius: 8, color: "oklch(0.2 0 0)", fontWeight: 600 }}>↑ Quadra / Campo ↑</div>
      <div style={{ display: "grid", gap: 6 }}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} style={{ display: "grid", gridTemplateColumns: "20px repeat(18, 1fr) 60px", gap: 4, alignItems: "center" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", textAlign: "center" }}>{String.fromCharCode(65 + r)}</div>
            {Array.from({ length: cols }).map((_, c) => {
              const key = `${r}-${c}`;
              const isUna = unavailable.has(key);
              const isSel = current === key;
              const bg = isSel ? "var(--seat-selected)" : isUna ? "var(--seat-unavailable)" : "var(--seat-available)";
              return (
                <div key={c}
                  onClick={() => !isUna && onSelectSeat({ setor: sectorLabel, fileira: String.fromCharCode(65+r), assento: String(c+1), price, _r: r, _c: c })}
                  style={{
                    aspectRatio: "1",
                    background: bg,
                    borderRadius: 3,
                    cursor: isUna ? "not-allowed" : "pointer",
                    boxShadow: isSel ? "0 0 0 2px oklch(1 0 0 / 0.4) inset" : "none",
                    transition: "transform .1s",
                  }}
                  onMouseEnter={e => { if (!isUna && !isSel) e.currentTarget.style.transform = "scale(1.15)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; }}
                />
              );
            })}
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", textAlign: "right" }}>{fmtPrice(price)}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 16, fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--fg-2)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-available)", borderRadius: 2 }}/>Disponível</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-selected)", borderRadius: 2, boxShadow: "0 0 0 1px oklch(1 0 0 / 0.4) inset" }}/>Selecionado</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, background: "var(--seat-unavailable)", borderRadius: 2 }}/>Indisponível</span>
      </div>
    </div>
  );
}

/* ============================================================
   SCREEN: CART
   ============================================================ */
function ScreenCart({ cart, onRemove, onCheckout, onNav }) {
  const [timer, setTimer] = useState(598);
  useEffect(() => {
    const t = setInterval(() => setTimer(x => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(timer / 60)).padStart(2, "0");
  const ss = String(timer % 60).padStart(2, "0");
  const subtotal = cart.reduce((a, x) => a + x.price, 0);
  const fee = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + fee;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
      <div className="t-eyebrow">Sua seleção</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 64, textTransform: "uppercase", margin: "10px 0 40px", letterSpacing: "0.02em", fontWeight: 500, lineHeight: 0.95 }}>Carrinho</h1>

      {cart.length === 0 ? (
        <div style={{ padding: 64, textAlign: "center", color: "var(--fg-2)", background: "var(--bg-1)", borderRadius: 16, border: "1px dashed var(--line)" }}>
          <Icon.ticket size={40} style={{ margin: "0 auto 16px", color: "var(--fg-3)", display: "block" }}/>
          Seu carrinho está vazio.
          <div style={{ marginTop: 16 }}>
            <button className="btn btn-primary btn-sm" onClick={() => onNav("explorar")}>Explorar eventos</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24 }}>
          <div style={{ display: "grid", gap: 16 }}>
            {/* Timer */}
            <div className="card" style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 18, borderColor: "var(--brand-magenta-border)" }}>
              <div style={{ color: "var(--brand-magenta)" }}><Icon.clock size={22}/></div>
              <div>
                <div className="t-eyebrow">Reserva expira em</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 34, letterSpacing: "0.04em", color: "var(--brand-magenta)", marginTop: 2, lineHeight: 1 }}>{mm}:{ss}</div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} style={{ width: 28, height: 4, background: i < Math.floor(timer / 120) ? "var(--brand-magenta)" : "var(--bg-4)", borderRadius: 2 }}/>
                ))}
              </div>
            </div>

            {/* Items */}
            {cart.map((it, i) => {
              const s = SPORTS[it.event.sport];
              const SportIcon = Icon[s.icon];
              return (
                <div key={i} className="card" style={{ display: "grid", gridTemplateColumns: "160px 1fr auto auto", gap: 20, alignItems: "center", padding: 16 }}>
                  <div style={{ position: "relative", aspectRatio: "4/3", borderRadius: 10, overflow: "hidden", background: `linear-gradient(135deg, ${s.soft}, var(--bg-1))` }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${s.color}22 0 2px, transparent 2px 12px)` }}/>
                    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: s.color, opacity: 0.25 }}>
                      <SportIcon size={56} stroke={1.3}/>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-2)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{it.event.league}</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 22, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 4 }}>
                      {it.event.title}
                    </div>
                    <div style={{ color: "var(--fg-1)", fontSize: 13, marginTop: 4 }}>{fmtDate(it.event.date)}</div>
                    <div style={{ color: "var(--fg-2)", fontSize: 13, marginTop: 4, fontFamily: "var(--font-mono)" }}>
                      {it.setor} &middot; Fileira {it.fileira} &middot; Assento {it.assento}
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: "0.02em" }}>{fmtPrice(it.price)}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => onRemove(i)} title="Remover" style={{ color: "var(--fg-2)" }}>
                    <Icon.trash size={16}/>
                  </button>
                </div>
              );
            })}

            <a onClick={() => onNav("explorar")} style={{ color: "var(--fg-1)", fontSize: 13, cursor: "pointer" }}>+ Adicionar mais assentos</a>
          </div>

          {/* Summary */}
          <aside style={{ position: "sticky", top: 96, alignSelf: "flex-start" }}>
            <div className="card" style={{ padding: 24 }}>
              <div className="t-eyebrow" style={{ marginBottom: 18 }}>Resumo</div>
              <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--fg-1)" }}>{cart.length} ingresso{cart.length !== 1 ? "s" : ""}</span>
                  <span className="t-mono">{fmtPrice(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--fg-1)" }}>Taxa (8%)</span>
                  <span className="t-mono">{fmtPrice(fee)}</span>
                </div>
                <div style={{ height: 1, background: "var(--line)", margin: "4px 0" }}/>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--fg-1)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Total</span>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 28, letterSpacing: "0.02em" }}>{fmtPrice(total)}</span>
                </div>
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: 20 }} onClick={onCheckout}>
                Finalizar pedido
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center", color: "var(--fg-2)", fontSize: 11, marginTop: 12, fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                <Icon.lock size={12}/> Pagamento seguro via Stripe
              </div>
              <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 12, lineHeight: 1.5 }}>
                Cartão ou Pix. Seu QR code é gerado assim que o pagamento é confirmado.
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { ScreenExplorar, ScreenEventDetail, ScreenCart, FootballSeatMap, BasketballSeatMap, SeatGrid, MiniCalendar });
