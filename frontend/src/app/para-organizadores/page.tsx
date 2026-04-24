"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import { Icon } from "@/components/ui/Icon";
import { apiFetch, ApiError } from "@/lib/api";

export default function ParaOrganizadoresPage() {
  const [form, setForm] = useState({ name: "", email: "", org: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch<void>("/leads/organizer", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSent(true);
      toast.success("Recebemos seu contato!");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Falha ao enviar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "64px 24px 96px" }}>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
          Para organizadores
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(48px, 7vw, 84px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "12px 0 28px",
            lineHeight: 0.9,
          }}
        >
          Venda mais. Repasse fácil.<br />
          <span style={{ color: "var(--brand-magenta)" }}>Operação simples.</span>
        </h1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 400px",
            gap: 48,
            marginTop: 20,
          }}
        >
          <div>
            <p style={{ fontSize: 16, color: "var(--fg-1)", lineHeight: 1.6, marginBottom: 28 }}>
              Clubes, ligas e organizadores de eventos esportivos: monte setores, configure lotes,
              gere cortesias, acompanhe vendas em tempo real, e receba o repasse sem burocracia.
            </p>

            <div style={{ display: "grid", gap: 10, marginBottom: 32 }}>
              {[
                "Dashboard em tempo real de vendas e ocupação",
                "Mapa de assentos editável e múltiplos lotes",
                "Códigos promocionais e cortesias ilimitados",
                "Repasse financeiro e notas fiscais por evento",
                "App dedicado pra operação de portaria",
                "Controles anti-cambismo que protegem seu torcedor",
              ].map((point) => (
                <div key={point} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <Icon.check size={16} style={{ color: "var(--success)", marginTop: 2 }} />
                  <span style={{ fontSize: 14, color: "var(--fg-1)" }}>{point}</span>
                </div>
              ))}
            </div>

            <Link href="/ajuda" style={{ fontSize: 13, color: "var(--brand-magenta)" }}>
              Ver casos de sucesso →
            </Link>
          </div>

          <div>
            {sent ? (
              <div
                style={{
                  padding: 32,
                  background: "var(--brand-magenta-soft)",
                  border: "1px solid var(--brand-magenta-border)",
                  borderRadius: 14,
                  textAlign: "center",
                }}
              >
                <Icon.check size={40} style={{ color: "var(--success)" }} />
                <h3 style={{ fontWeight: 600, fontSize: 18, margin: "12px 0 6px" }}>
                  Contato recebido
                </h3>
                <p style={{ fontSize: 13, color: "var(--fg-2)", margin: 0 }}>
                  Nosso time comercial fala com você em até 1 dia útil.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{
                  padding: 24,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  display: "grid",
                  gap: 12,
                }}
              >
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    textTransform: "uppercase",
                    letterSpacing: "0.02em",
                    fontWeight: 500,
                    margin: 0,
                  }}
                >
                  Vender pela Catraca
                </h3>
                {[
                  { key: "name", label: "Seu nome", type: "text" },
                  { key: "email", label: "E-mail", type: "email" },
                  { key: "org", label: "Clube / organização", type: "text" },
                  { key: "phone", label: "Telefone", type: "tel" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="field-label">{f.label}</label>
                    <input
                      type={f.type}
                      className="input"
                      required
                      value={form[f.key as keyof typeof form]}
                      onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}
                <div>
                  <label className="field-label">Sobre seu evento</label>
                  <textarea
                    className="input"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    style={{ resize: "vertical", minHeight: 70 }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                  style={{ justifyContent: "center" }}
                >
                  {submitting ? "Enviando…" : "Entrar em contato"}
                  {!submitting && <Icon.arrow size={16} />}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
