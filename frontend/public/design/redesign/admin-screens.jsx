/* ============================================================
   CATRACA REDESIGN — Admin: login, dashboard, CRUD telas, validar
   ============================================================ */

const RD_WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const RD_MO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const rdFmtDate = (d) => `${RD_WD[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")} ${RD_MO[d.getMonth()]}. ${d.getFullYear()}`;
const rdFmtPrice = (n) => `R$ ${n.toFixed(2).replace(".", ",")}`;

const RD_ORGS = [
  { id: "o1", name: "Flamengo", slug: "flamengo", status: "ativo", updated: new Date("2026-04-20") },
  { id: "o2", name: "Corinthians", slug: "corinthians", status: "ativo", updated: new Date("2026-04-18") },
  { id: "o3", name: "Sada Cruzeiro", slug: "sada", status: "revisao", updated: new Date("2026-04-10") },
];

const RD_VENUES = [
  { id: "v1", name: "Maracanã", city: "Rio de Janeiro, RJ", cap: 78838, org: "Flamengo" },
  { id: "v2", name: "Neo Química Arena", city: "São Paulo, SP", cap: 49205, org: "Corinthians" },
  { id: "v3", name: "Arena Sada", city: "Contagem, MG", cap: 5200, org: "Sada Cruzeiro" },
];

const RD_ADMIN_EVENTS = [
  { id: "e1", title: "Flamengo vs Fluminense", sport: "futebol", date: new Date("2026-04-26T18:30"), venue: "Maracanã", sold: 72000, cap: 78838 },
  { id: "e2", title: "Corinthians vs Palmeiras", sport: "futebol", date: new Date("2026-04-26T16:00"), venue: "Neo Química Arena", sold: 41000, cap: 49205 },
  { id: "e3", title: "Flamengo vs Franca", sport: "basquete", date: new Date("2026-04-15T20:00"), venue: "Maracanãzinho", sold: 6200, cap: 8000 },
];

function AdminShell({ active, eyebrow, title, subtitle, children, onNav }) {
  const items = [
    { id: "admin-dashboard", label: "Dashboard", icon: Icon.spark },
    { id: "admin-organizacoes", label: "Organizações", icon: Icon.shield },
    { id: "admin-estadios", label: "Estádios", icon: Icon.pin },
    { id: "admin-eventos", label: "Eventos", icon: Icon.calendar },
    { id: "admin-validar", label: "Validar", icon: Icon.qr },
  ];
  return (
    <div className="rd-admin-root" style={{ display: "grid", gridTemplateColumns: "minmax(200px, 240px) 1fr", minHeight: "100vh" }}>
      <aside style={{
        borderRight: "1px solid var(--line)",
        background: "var(--bg-1)",
        padding: "24px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}>
        <div style={{ padding: "8px 12px 20px", borderBottom: "1px solid var(--line)", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <LogoMark size={28}/>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 14, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>Catraca</div>
              <div style={{ fontSize: 10, color: "var(--fg-3)", fontFamily: "var(--font-mono)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Admin</div>
            </div>
          </div>
        </div>
        {items.map((it) => {
          const Ico = it.icon;
          const isOn = active === it.id;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => onNav(it.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: "var(--r-3)",
                textAlign: "left",
                fontSize: 13,
                fontWeight: 600,
                color: isOn ? "white" : "var(--fg-1)",
                background: isOn ? "var(--brand-magenta)" : "transparent",
                border: 0,
                cursor: "pointer",
                transition: "background .15s, color .15s",
              }}
            >
              <Ico size={18}/>
              {it.label}
            </button>
          );
        })}
        <div style={{ flex: 1 }}/>
        <button type="button" className="btn btn-secondary btn-sm" style={{ width: "100%" }} onClick={() => onNav("admin-login")}>
          Sair
        </button>
      </aside>
      <main style={{ padding: "clamp(24px, 4vw, 40px)", paddingBottom: 100 }}>
        {eyebrow && <div className="t-eyebrow">{eyebrow}</div>}
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px, 5vw, 52px)", textTransform: "uppercase", margin: "8px 0 12px", fontWeight: 500, lineHeight: 0.95 }}>{title}</h1>
        {subtitle && <p style={{ color: "var(--fg-1)", fontSize: 14, maxWidth: 560, marginBottom: 28 }}>{subtitle}</p>}
        {children}
      </main>
    </div>
  );
}

function RDAdminLogin({ onNav }) {
  return (
    <>
      <a
        href="index.html"
        style={{
          position: "fixed",
          top: 14,
          right: 16,
          zIndex: 201,
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--fg-2)",
          padding: "8px 12px",
          borderRadius: "var(--r-pill)",
          border: "1px solid var(--line)",
          background: "oklch(0.14 0.008 300 / 0.85)",
          backdropFilter: "blur(10px)",
        }}
      >
        ← Hub
      </a>
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 32,
        background:
          "radial-gradient(800px 400px at 50% -20%, oklch(0.64 0.22 5 / 0.12), transparent 70%), var(--bg-0)",
      }}>
        <div className="card" style={{ width: "100%", maxWidth: 400, padding: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <span style={{ width: 56, height: 56, borderRadius: 16, background: "var(--brand-magenta-soft)", display: "grid", placeItems: "center", color: "var(--brand-magenta)" }}>
              <Icon.shield size={28}/>
            </span>
          </div>
          <div className="t-eyebrow" style={{ textAlign: "center" }}>Área restrita</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, textTransform: "uppercase", textAlign: "center", margin: "8px 0 8px", fontWeight: 500 }}>Admin</h2>
          <p style={{ color: "var(--fg-2)", fontSize: 13, textAlign: "center", marginBottom: 24 }}>Operadores de organização e suporte Catraca.</p>
          <div style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">E-mail corporativo</label>
              <input className="input" placeholder="admin@catraca.app" type="email"/>
            </div>
            <div>
              <label className="field-label">Senha</label>
              <input className="input" placeholder="••••••••" type="password"/>
            </div>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onNav("admin-dashboard")}>Entrar</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNav("login")}>← Voltar ao login público</button>
          </div>
        </div>
      </div>
    </>
  );
}

function RDAdminDashboard({ onNav }) {
  const stats = [
    { k: "Organizações", v: "24", d: "+2 esta semana" },
    { k: "Estádios", v: "41", d: "mapeados" },
    { k: "Eventos ativos", v: "18", d: "próximos 30d" },
    { k: "Check-ins hoje", v: "1.284", d: "acumulado" },
  ];
  return (
    <AdminShell
      active="admin-dashboard"
      eyebrow="Visão geral"
      title="Dashboard"
      subtitle="Resumo operacional do redesign — dados ilustrativos."
      onNav={onNav}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }} className="rd-stat-grid">
        {stats.map((s) => (
          <div key={s.k} className="card" style={{ padding: 20 }}>
            <div className="t-eyebrow" style={{ fontSize: 9 }}>{s.k}</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 36, marginTop: 8, letterSpacing: "0.02em" }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 6 }}>{s.d}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 24, padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)", fontWeight: 700, fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase" }}>Últimas validações</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--fg-2)", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Ingresso</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Evento</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Hora</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: "CTR-8F2A", ev: "Flamengo vs Fluminense", t: "18:42", ok: true },
              { id: "CTR-1B9C", ev: "Corinthians vs Palmeiras", t: "18:38", ok: true },
              { id: "CTR-XX00", ev: "—", t: "18:35", ok: false },
            ].map((row) => (
              <tr key={row.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "14px 20px", fontFamily: "var(--font-mono)" }}>{row.id}</td>
                <td style={{ padding: "14px 20px" }}>{row.ev}</td>
                <td style={{ padding: "14px 20px", color: "var(--fg-2)" }}>{row.t}</td>
                <td style={{ padding: "14px 20px" }}>
                  {row.ok ? <span className="badge badge-success">OK</span> : <span className="badge badge-danger">Inválido</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function RDAdminOrganizacoes({ onNav }) {
  return (
    <AdminShell
      active="admin-organizacoes"
      eyebrow="Cadastro"
      title="Organizações"
      subtitle="Clubes e entidades com acesso ao painel."
      onNav={onNav}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button type="button" className="btn btn-primary btn-sm"><Icon.plus size={16}/> Nova organização</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--fg-2)", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Nome</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Slug</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Status</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Atualizado</th>
            </tr>
          </thead>
          <tbody>
            {RD_ORGS.map((o) => (
              <tr key={o.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "14px 20px", fontWeight: 600 }}>{o.name}</td>
                <td style={{ padding: "14px 20px", fontFamily: "var(--font-mono)", color: "var(--fg-2)" }}>{o.slug}</td>
                <td style={{ padding: "14px 20px" }}>
                  {o.status === "ativo" ? <span className="badge badge-success">Ativo</span> : <span className="badge badge-warn">Revisão</span>}
                </td>
                <td style={{ padding: "14px 20px", color: "var(--fg-2)" }}>{rdFmtDate(o.updated)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function RDAdminEstadios({ onNav }) {
  return (
    <AdminShell
      active="admin-estadios"
      eyebrow="Infraestrutura"
      title="Estádios"
      subtitle="Locais vinculados a organizações."
      onNav={onNav}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <button type="button" className="btn btn-secondary btn-sm">Importar CSV</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--fg-2)", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Nome</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Cidade</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Org</th>
              <th style={{ textAlign: "right", padding: "12px 20px" }}>Capacidade</th>
            </tr>
          </thead>
          <tbody>
            {RD_VENUES.map((v) => (
              <tr key={v.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "14px 20px", fontWeight: 600 }}>{v.name}</td>
                <td style={{ padding: "14px 20px", color: "var(--fg-1)" }}>{v.city}</td>
                <td style={{ padding: "14px 20px" }}>{v.org}</td>
                <td style={{ padding: "14px 20px", textAlign: "right", fontFamily: "var(--font-mono)" }}>{v.cap.toLocaleString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function RDAdminEventos({ onNav }) {
  return (
    <AdminShell
      active="admin-eventos"
      eyebrow="Agenda"
      title="Eventos"
      subtitle="Publicação e lotação (mock)."
      onNav={onNav}
    >
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--fg-2)", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Evento</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Esporte</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Data</th>
              <th style={{ textAlign: "left", padding: "12px 20px" }}>Local</th>
              <th style={{ textAlign: "right", padding: "12px 20px" }}>Vendidos</th>
            </tr>
          </thead>
          <tbody>
            {RD_ADMIN_EVENTS.map((ev) => (
              <tr key={ev.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "14px 20px", fontWeight: 600 }}>{ev.title}</td>
                <td style={{ padding: "14px 20px" }}><SportBadge sport={ev.sport}/></td>
                <td style={{ padding: "14px 20px", color: "var(--fg-2)" }}>{rdFmtDate(ev.date)}</td>
                <td style={{ padding: "14px 20px", color: "var(--fg-1)" }}>{ev.venue}</td>
                <td style={{ padding: "14px 20px", textAlign: "right", fontFamily: "var(--font-mono)" }}>
                  {ev.sold.toLocaleString("pt-BR")} / {ev.cap.toLocaleString("pt-BR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function RDAdminValidar({ onNav }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);

  const run = () => {
    const t = code.trim().toUpperCase();
    if (t.includes("8F2A") || t === "CTR-8F2A") {
      setResult({
        ok: true,
        ticket: "CTR-8F2A",
        event: "Flamengo vs Fluminense",
        setor: "Sul · A5",
        holder: "Marcos Borges",
        price: 120,
      });
    } else if (t) {
      setResult({ ok: false, msg: "Código não encontrado ou já utilizado." });
    } else {
      setResult(null);
    }
  };

  return (
    <AdminShell
      active="admin-validar"
      eyebrow="Portaria"
      title="Validar ingresso"
      subtitle="Digite o código do QR ou cole o identificador do ingresso."
      onNav={onNav}
    >
      <div className="card" style={{ padding: 24, maxWidth: 560 }}>
        <label className="field-label">Código / ID</label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="CTR-… ou payload do QR"
            value={code}
            onChange={(e) => { setCode(e.target.value); setResult(null); }}
            onKeyDown={(e) => e.key === "Enter" && run()}
          />
          <button type="button" className="btn btn-primary" onClick={run}>Validar</button>
        </div>
        <p style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 12, fontFamily: "var(--font-mono)" }}>
          Dica protótipo: use <kbd>CTR-8F2A</kbd> para sucesso.
        </p>
      </div>

      {result && (
        <div className="card" style={{ marginTop: 20, padding: 24, maxWidth: 560, borderColor: result.ok ? "var(--success)" : "var(--danger)" }}>
          {result.ok ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span className="badge badge-success">Válido</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{result.ticket}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>{result.event}</div>
              <div style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 12 }}>{result.setor}</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--fg-2)" }}>Titular</span>
                <span style={{ fontWeight: 600 }}>{result.holder}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginTop: 8 }}>
                <span style={{ color: "var(--fg-2)" }}>Valor</span>
                <span style={{ fontFamily: "var(--font-display)", letterSpacing: "0.02em" }}>{rdFmtPrice(result.price)}</span>
              </div>
              <button type="button" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: 20 }} onClick={() => setResult({ ...result, checked: true })}>
                Registrar check-in
              </button>
            </>
          ) : (
            <>
              <span className="badge badge-danger" style={{ marginBottom: 12 }}>Recusado</span>
              <div style={{ color: "var(--fg-1)", fontSize: 14 }}>{result.msg}</div>
            </>
          )}
        </div>
      )}
    </AdminShell>
  );
}

Object.assign(window, {
  RDAdminLogin,
  RDAdminDashboard,
  RDAdminOrganizacoes,
  RDAdminEstadios,
  RDAdminEventos,
  RDAdminValidar,
});
