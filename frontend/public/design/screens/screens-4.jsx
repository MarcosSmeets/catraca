/* ============================================================
   CATRACA — Checkout screen (Pagamento + Confirmação)
   ============================================================ */

function ScreenCheckout({ cart, onNav, onPaid }) {
  const [step, setStep] = useState(1); // 1 = pagamento, 2 = confirmação
  const [form, setForm] = useState({
    nome: "", email: "", cpf: "", telefone: "",
    cep: "", logradouro: "", bairro: "", cidade: "São Paulo",
    method: "credito", card: "", validade: "", cvc: "", parcelas: "1x",
  });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const subtotal = cart.reduce((a, x) => a + x.price, 0);
  const fee = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + fee;

  const summary = (
    <aside style={{ position: "sticky", top: 96, alignSelf: "flex-start" }}>
      <div className="card" style={{ padding: 22 }}>
        <div className="t-eyebrow" style={{ marginBottom: 14 }}>Pedido</div>
        {cart.length === 0 ? (
          <div style={{ color: "var(--fg-2)", fontSize: 13 }}>Carrinho vazio</div>
        ) : (
          <>
            {cart.map((it, i) => (
              <div key={i} style={{ paddingBottom: 14, marginBottom: 14, borderBottom: i === cart.length - 1 ? "0" : "1px solid var(--line)" }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{it.event.title}</div>
                <div style={{ color: "var(--fg-2)", fontSize: 12, marginTop: 2 }}>{fmtDate(it.event.date)}</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginTop: 8 }}>
                  <span style={{ color: "var(--fg-1)" }}>{it.setor} · {it.fileira}{it.assento}</span>
                  <span className="t-mono">{fmtPrice(it.price)}</span>
                </div>
              </div>
            ))}
            <div style={{ height: 1, background: "var(--line)", margin: "4px 0 14px" }}/>
            <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--fg-1)" }}><span>Subtotal</span><span className="t-mono">{fmtPrice(subtotal)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--fg-1)" }}><span>Taxa</span><span className="t-mono">{fmtPrice(fee)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
                <span style={{ fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 13 }}>Total</span>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 26, letterSpacing: "0.02em" }}>{fmtPrice(total)}</span>
              </div>
            </div>
          </>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center", color: "var(--fg-2)", fontSize: 11, marginTop: 14, fontFamily: "var(--font-mono)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
        <Icon.lock size={12}/> Pagamento seguro via Stripe
      </div>
    </aside>
  );

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
      <div className="t-eyebrow">Finalizar compra</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 64, textTransform: "uppercase", margin: "10px 0 28px", letterSpacing: "0.02em", fontWeight: 500, lineHeight: 0.95 }}>Checkout</h1>

      {/* Stepper */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 40 }}>
        <Step n={1} label="Pagamento" active={step === 1} done={step > 1}/>
        <div style={{ width: 60, height: 1, background: step > 1 ? "var(--brand-magenta)" : "var(--line)" }}/>
        <Step n={2} label="Confirmação" active={step === 2} done={false}/>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 32 }}>
        {step === 1 ? (
          <div style={{ display: "grid", gap: 20 }}>
            {/* Buyer */}
            <div className="card" style={{ padding: 24 }}>
              <div className="t-eyebrow" style={{ marginBottom: 18 }}>Dados do comprador</div>
              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <label className="field-label">Nome completo</label>
                  <input className="input" placeholder="Rafael Souza" value={form.nome} onChange={set("nome")}/>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label className="field-label">E-mail</label>
                    <input className="input" placeholder="rafael@exemplo.com" value={form.email} onChange={set("email")}/>
                  </div>
                  <div>
                    <label className="field-label">CPF</label>
                    <input className="input" placeholder="000.000.000-00" value={form.cpf} onChange={set("cpf")}/>
                  </div>
                </div>
                <div>
                  <label className="field-label">Telefone</label>
                  <input className="input" placeholder="(11) 98765-4321" value={form.telefone} onChange={set("telefone")}/>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="card" style={{ padding: 24 }}>
              <div className="t-eyebrow" style={{ marginBottom: 18 }}>Endereço de cobrança</div>
              <div style={{ display: "grid", gap: 14 }}>
                <div style={{ maxWidth: 220 }}>
                  <label className="field-label">CEP</label>
                  <input className="input" placeholder="00000-000" value={form.cep} onChange={set("cep")}/>
                </div>
                <div>
                  <label className="field-label">Logradouro</label>
                  <input className="input" placeholder="Rua, Avenida…" value={form.logradouro} onChange={set("logradouro")}/>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label className="field-label">Bairro</label>
                    <input className="input" placeholder="Bairro" value={form.bairro} onChange={set("bairro")}/>
                  </div>
                  <div>
                    <label className="field-label">Cidade</label>
                    <input className="input" value={form.cidade} onChange={set("cidade")}/>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="card" style={{ padding: 24 }}>
              <div className="t-eyebrow" style={{ marginBottom: 18 }}>Forma de pagamento</div>

              {/* Quick pay */}
              <button style={{
                width: "100%", height: 52, background: "white", borderRadius: 12, border: "0",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                cursor: "pointer", fontWeight: 600, fontSize: 15, color: "#333",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#4285F4"/><text x="12" y="16" textAnchor="middle" fontSize="11" fill="white" fontFamily="sans-serif" fontWeight="700">G</text></svg>
                Pay
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--fg-3)", fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: "0.14em", textTransform: "uppercase", margin: "18px 0" }}>
                <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
                ou pague com cartão
                <div style={{ flex: 1, height: 1, background: "var(--line)" }}/>
              </div>

              {/* Credit / Debit tabs */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 4, background: "var(--bg-3)", borderRadius: 12, marginBottom: 18 }}>
                {[["credito", "Crédito"], ["debito", "Débito"]].map(([k, l]) => {
                  const active = form.method === k;
                  return (
                    <button key={k} onClick={() => setForm(f => ({ ...f, method: k }))} style={{
                      height: 40, borderRadius: 8,
                      background: active ? "var(--brand-magenta)" : "transparent",
                      color: active ? "white" : "var(--fg-1)",
                      fontWeight: 600, fontSize: 13, cursor: "pointer",
                      transition: "all .15s",
                    }}>{l}</button>
                  );
                })}
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <label className="field-label">Número do cartão</label>
                  <div style={{ position: "relative" }}>
                    <Icon.ticket size={16} style={{ position: "absolute", left: 14, top: 14, color: "var(--fg-2)" }}/>
                    <input className="input" placeholder="1234 1234 1234 1234" value={form.card} onChange={set("card")} style={{ paddingLeft: 40, fontFamily: "var(--font-mono)" }}/>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  <div>
                    <label className="field-label">Validade</label>
                    <input className="input" placeholder="MM / AA" value={form.validade} onChange={set("validade")} style={{ fontFamily: "var(--font-mono)" }}/>
                  </div>
                  <div>
                    <label className="field-label">CVC</label>
                    <input className="input" placeholder="CVC" value={form.cvc} onChange={set("cvc")} style={{ fontFamily: "var(--font-mono)" }}/>
                  </div>
                </div>
                {form.method === "credito" && (
                  <div>
                    <label className="field-label">Parcelas</label>
                    <select className="select" value={form.parcelas} onChange={set("parcelas")}>
                      <option value="1x">1x de {fmtPrice(total)} (à vista)</option>
                      <option value="2x">2x de {fmtPrice(total / 2)} sem juros</option>
                      <option value="3x">3x de {fmtPrice(total / 3)} sem juros</option>
                      <option value="4x">4x de {fmtPrice(total / 4)} sem juros</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            <button className="btn btn-primary btn-lg" style={{ width: "100%" }} onClick={() => setStep(2)}>
              Revisar pedido →
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div className="t-eyebrow" style={{ marginBottom: 18 }}>Revisão do pedido</div>
              <div style={{ display: "grid", gap: 12 }}>
                <Row k="Comprador" v={form.nome || "Marcos Borges Smeets"}/>
                <Row k="E-mail" v={form.email || "marcosbsmeets@gmail.com"}/>
                <Row k="Pagamento" v={form.method === "credito" ? "Cartão de crédito" : form.method === "debito" ? "Cartão de débito" : "Google Pay"}/>
                <div style={{ height: 1, background: "var(--line)", margin: "4px 0" }}/>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700 }}>Total</span>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 30, letterSpacing: "0.02em" }}>{fmtPrice(total)}</span>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 12 }}>
              <button className="btn btn-secondary btn-lg" onClick={() => setStep(1)}>← Voltar</button>
              <button className="btn btn-primary btn-lg" onClick={() => onPaid && onPaid()}>
                Pagar {fmtPrice(total)}
              </button>
            </div>

            <div style={{ color: "var(--fg-2)", fontSize: 12, textAlign: "center", lineHeight: 1.5 }}>
              Ao confirmar você concorda com nossos Termos. Seu QR code será gerado imediatamente após a confirmação do pagamento.
            </div>
          </div>
        )}
        {summary}
      </div>
    </div>
  );
}

function Step({ n, label, active, done }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 26, height: 26, borderRadius: 6,
        background: active || done ? "var(--brand-magenta)" : "var(--bg-3)",
        color: active || done ? "white" : "var(--fg-2)",
        display: "grid", placeItems: "center",
        fontSize: 12, fontWeight: 700, fontFamily: "var(--font-mono)",
      }}>{done ? "✓" : n}</div>
      <span style={{
        fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700,
        color: active ? "var(--fg-0)" : "var(--fg-2)",
      }}>{label}</span>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
      <span style={{ color: "var(--fg-2)" }}>{k}</span>
      <span style={{ color: "var(--fg-0)", fontWeight: 600 }}>{v}</span>
    </div>
  );
}

Object.assign(window, { ScreenCheckout });
