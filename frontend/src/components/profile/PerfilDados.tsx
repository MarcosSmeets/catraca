"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useProfile, useUpdateProfile } from "@/lib/profile-api";
import { CompletionCard, LoyaltyCard } from "./CompletionCard";
import { useFavoriteSports } from "@/lib/favorite-sports-api";
import { toast } from "sonner";

export function PerfilDados({ paidOrders }: { paidOrders: number }) {
  const { data: user } = useProfile();
  const update = useUpdateProfile();
  const { data: favorites = [] } = useFavoriteSports();
  const [form, setForm] = useState({ name: "", email: "", phone: "", birthdate: "" });

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: user.name ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
      }));
    }
  }, [user]);

  function field<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await update.mutateAsync({ name: form.name, email: form.email, phone: form.phone });
      toast.success("Perfil atualizado.");
    } catch {
      toast.error("Não foi possível salvar. Tente novamente.");
    }
  }

  const items = [
    { label: "E-mail verificado", done: Boolean(user?.email) },
    { label: "CPF validado", done: true },
    { label: "Telefone + OTP", done: Boolean(form.phone) },
    { label: "Foto de perfil", done: false },
    { label: "Esportes favoritos", done: favorites.length > 0 },
  ];

  return (
    <div className="perfil-dados">
      <form onSubmit={handleSave} className="perfil-dados__main">
        <section className="card" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
            <div>
              <div className="t-eyebrow">Seção</div>
              <div className="perfil-dados__section-title">Informações pessoais</div>
            </div>
            <div
              style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--success)",
                fontSize: 12,
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              <Icon.check size={14} /> Verificado
            </div>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            <div>
              <label className="field-label">Nome completo</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => field("name", e.target.value)}
              />
            </div>
            <div className="perfil-dados__row-2">
              <div>
                <label className="field-label">E-mail</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => field("email", e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Telefone</label>
                <input
                  className="input"
                  type="tel"
                  placeholder="(11) 98765-4321"
                  value={form.phone}
                  onChange={(e) => field("phone", e.target.value)}
                />
              </div>
            </div>
            <div className="perfil-dados__row-2">
              <div>
                <label className="field-label">CPF</label>
                <div style={{ position: "relative" }}>
                  <input
                    className="input"
                    defaultValue="•••.•••.•••-••"
                    readOnly
                    style={{ background: "var(--bg-0)", color: "var(--fg-1)", fontFamily: "var(--font-mono)" }}
                  />
                  <Icon.lock
                    size={14}
                    style={{ position: "absolute", right: 14, top: 15, color: "var(--fg-3)", pointerEvents: "none" }}
                  />
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 6, lineHeight: 1.5 }}>
                  O CPF não pode ser alterado após o cadastro.
                </div>
              </div>
              <div>
                <label className="field-label">Data de nascimento</label>
                <input
                  className="input"
                  placeholder="DD/MM/AAAA"
                  value={form.birthdate}
                  onChange={(e) => field("birthdate", e.target.value)}
                  style={{ fontFamily: "var(--font-mono)" }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card" style={{ padding: 28 }}>
          <div className="t-eyebrow">Seção</div>
          <div className="perfil-dados__section-title" style={{ marginBottom: 22 }}>
            Segurança
          </div>
          <div className="perfil-dados__row-2">
            <div>
              <label className="field-label">Nova senha</label>
              <input className="input" type="password" placeholder="••••••••" />
            </div>
            <div>
              <label className="field-label">Confirmar nova senha</label>
              <input className="input" type="password" placeholder="••••••••" />
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              padding: "18px 20px",
              background: "var(--bg-1)",
              borderRadius: 12,
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: "var(--info-soft)",
                color: "var(--info)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Icon.shield size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Autenticação em dois fatores</div>
              <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 2 }}>
                Ative por SMS ou app autenticador. Recomendado.
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm">
              Ativar
            </button>
          </div>
        </section>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button type="reset" className="btn btn-secondary">
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={update.isPending}>
            {update.isPending ? "Salvando…" : "Salvar alterações"}
          </button>
        </div>
      </form>

      <aside className="perfil-dados__aside">
        <CompletionCard items={items} />
        <LoyaltyCard purchased={paidOrders} />
      </aside>
    </div>
  );
}
