/* ============================================================
   CATRACA REDESIGN — Público: login, cadastro, perfil
   ============================================================ */

function RDHubLink() {
  return (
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
  );
}

function RDLogin({ onNav }) {
  return (
    <>
      <RDHubLink/>
      <div className="rd-split" style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{
          position: "relative",
          background: "linear-gradient(180deg, oklch(0.94 0.008 300) 0%, oklch(0.88 0.01 20) 100%)",
          color: "oklch(0.15 0.006 300)",
          padding: "64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(135deg, oklch(0.58 0.22 5 / 0.05) 0 2px, transparent 2px 18px)" }}/>
          <div style={{ position: "absolute", right: -40, bottom: -40, opacity: 0.08 }}>
            <LogoMark size={440} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)"/>
          </div>
          <div style={{ position: "relative" }}>
            <LogoLockup height={30} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)"/>
          </div>
          <div style={{ position: "relative" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 6vw, 72px)", textTransform: "uppercase", letterSpacing: "0.01em", margin: 0, lineHeight: 0.9, fontWeight: 500 }}>
              Conta Catraca.<br/>Um lugar só.
            </h2>
            <p style={{ maxWidth: 420, fontSize: 15, color: "oklch(0.35 0.006 300)", marginTop: 24, lineHeight: 1.5 }}>
              Gerencie dados pessoais, preferências e segurança. O fluxo de compra continua no app principal.
            </p>
          </div>
          <div style={{ position: "relative", fontFamily: "var(--font-mono)", fontSize: 10, color: "oklch(0.5 0 0)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
            © 2026 Catraca
          </div>
        </div>

        <div style={{ padding: "clamp(40px, 8vw, 96px)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ maxWidth: 400, margin: "0 auto", width: "100%" }}>
            <div className="t-eyebrow">Público</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 56, textTransform: "uppercase", letterSpacing: "0.02em", fontWeight: 500, margin: "8px 0 8px", lineHeight: 1 }}>Entrar</h2>
            <p style={{ color: "var(--fg-1)", fontSize: 14, margin: "0 0 32px" }}>Acesse com e-mail e senha.</p>

            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <label className="field-label">E-mail</label>
                <input className="input" placeholder="voce@email.com" type="email"/>
              </div>
              <div>
                <label className="field-label">Senha</label>
                <input className="input" placeholder="••••••••" type="password"/>
                <span style={{ display: "block", textAlign: "right", fontSize: 12, color: "var(--brand-magenta)", marginTop: 8, cursor: "pointer" }}>Esqueci minha senha</span>
              </div>
              <button className="btn btn-primary btn-lg" type="button" onClick={() => onNav("perfil")}>Entrar</button>

              <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--fg-3)", fontSize: 11, fontFamily: "var(--font-mono)", letterSpacing: "0.14em", textTransform: "uppercase", margin: "4px 0" }}>
                <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
                ou
                <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button type="button" className="btn btn-secondary">Google</button>
                <button type="button" className="btn btn-secondary">Apple</button>
              </div>

              <div style={{ textAlign: "center", fontSize: 13, color: "var(--fg-1)", marginTop: 12 }}>
                Não tem conta?{" "}
                <button type="button" onClick={() => onNav("cadastro")} style={{ color: "var(--brand-magenta)", fontWeight: 600, background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}>
                  Criar conta
                </button>
              </div>

              <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--line)", fontSize: 12, color: "var(--fg-2)" }}>
                Operador?{" "}
                <button type="button" onClick={() => onNav("admin-login")} style={{ color: "var(--brand-magenta)", fontWeight: 600, background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}>
                  Acesso admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function RDSignup({ onNav }) {
  return (
    <>
      <RDHubLink/>
      <div className="rd-split" style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{
          position: "relative",
          background: "var(--bg-1)",
          padding: "64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          borderRight: "1px solid var(--line)",
        }}>
          <div className="t-eyebrow" style={{ marginBottom: 12 }}>Por que criar conta</div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 48, textTransform: "uppercase", margin: 0, lineHeight: 0.95, fontWeight: 500 }}>
            Histórico,<br/>alertas,<br/><span style={{ color: "var(--brand-magenta)" }}>revenda</span>.
          </h2>
          <p style={{ color: "var(--fg-1)", fontSize: 14, marginTop: 20, maxWidth: 360, lineHeight: 1.55 }}>
            Uma conta unifica compras, ingressos digitais e anúncios na revenda com a mesma identidade verificada.
          </p>
        </div>
        <div style={{ padding: "clamp(40px, 8vw, 96px)", display: "flex", alignItems: "center" }}>
          <div style={{ maxWidth: 420, margin: "0 auto", width: "100%" }}>
            <div className="t-eyebrow">Cadastro</div>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: 52, textTransform: "uppercase", fontWeight: 500, margin: "8px 0 8px", lineHeight: 1 }}>Criar conta</h2>
            <p style={{ color: "var(--fg-1)", fontSize: 14, marginBottom: 28 }}>Leva menos de um minuto.</p>
            <div style={{ display: "grid", gap: 16 }}>
              <div>
                <label className="field-label">Nome completo</label>
                <input className="input" placeholder="Seu nome"/>
              </div>
              <div>
                <label className="field-label">E-mail</label>
                <input className="input" placeholder="voce@email.com" type="email"/>
              </div>
              <div>
                <label className="field-label">Senha</label>
                <input className="input" placeholder="Mínimo 8 caracteres" type="password"/>
              </div>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "var(--fg-1)", cursor: "pointer" }}>
                <input type="checkbox" style={{ marginTop: 3 }}/>
                <span>Li e aceito os Termos e a Política de privacidade.</span>
              </label>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => onNav("perfil")}>Criar conta</button>
              <div style={{ textAlign: "center", fontSize: 13, color: "var(--fg-1)" }}>
                Já tem conta?{" "}
                <button type="button" onClick={() => onNav("login")} style={{ color: "var(--brand-magenta)", fontWeight: 600, background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}>
                  Entrar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function RDPerfil({ onNav }) {
  return (
    <>
      <RDHubLink/>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 100px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
          <LogoLockup height={26}/>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNav("login")}>Sair</button>
        </div>
        <div className="t-eyebrow">Conta</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 48, textTransform: "uppercase", margin: "10px 0 8px", fontWeight: 500, lineHeight: 0.95 }}>Perfil</h1>
        <p style={{ color: "var(--fg-1)", fontSize: 14, marginBottom: 28 }}>Dados mockados para o protótipo de redesign.</p>

        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <div className="t-eyebrow" style={{ marginBottom: 16 }}>Identidade</div>
          <div style={{ display: "grid", gap: 14 }}>
            <div>
              <label className="field-label">Nome exibido</label>
              <input className="input" defaultValue="Marcos Borges"/>
            </div>
            <div>
              <label className="field-label">E-mail</label>
              <input className="input" defaultValue="marcos@exemplo.com" type="email"/>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label className="field-label">CPF</label>
                <input className="input" defaultValue="000.000.000-00"/>
              </div>
              <div>
                <label className="field-label">Telefone</label>
                <input className="input" defaultValue="(11) 98765-4321"/>
              </div>
            </div>
            <button type="button" className="btn btn-primary">Salvar alterações</button>
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div className="t-eyebrow" style={{ marginBottom: 16 }}>Segurança</div>
          <p style={{ fontSize: 13, color: "var(--fg-2)", marginBottom: 14 }}>Autenticação em dois fatores e sessões ativas (placeholder).</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary btn-sm">Ativar 2FA</button>
            <button type="button" className="btn btn-secondary btn-sm">Ver sessões</button>
          </div>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { RDLogin, RDSignup, RDPerfil, RDHubLink });
