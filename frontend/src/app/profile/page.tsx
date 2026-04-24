"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import { ProfileSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency } from "@/lib/mock-data";
import { useProfile, useUpdateProfile } from "@/lib/profile-api";
import { useOrders } from "@/lib/orders-api";
import { toast } from "sonner";

type Tab = "account" | "orders";

export default function ProfilePage() {
  const [tab, setTab] = useState<Tab>("account");
  const { data: user, isLoading: userLoading } = useProfile();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const updateProfileMutation = useUpdateProfile();

  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email, phone: user.phone });
    }
  }, [user]);

  function updateField(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({ name: form.name, email: form.email, phone: form.phone });
      toast.success("Perfil atualizado com sucesso!");
    } catch {
      toast.error("Não foi possível salvar. Tente novamente.");
    }
  }

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-6 py-10 pb-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="t-eyebrow">Conta</p>
            <h1
              className="font-display uppercase tracking-wide mt-2"
              style={{
                fontSize: "clamp(2rem, 5vw, 3rem)",
                fontWeight: 500,
                lineHeight: 0.95,
                color: "var(--fg-0)",
              }}
            >
              Perfil
            </h1>
            <p className="text-sm mt-2" style={{ color: "var(--fg-1)" }}>
              Dados da sua conta e pedidos recentes.
            </p>
          </div>

          <div
            className="w-14 h-14 flex items-center justify-center shrink-0"
            style={{
              borderRadius: "var(--r-3)",
              background: "var(--brand-magenta-soft)",
              color: "var(--brand-magenta)",
            }}
          >
            <span className="font-display font-bold text-lg uppercase">
              {(user?.name ?? "?")
                .split(" ")
                .slice(0, 2)
                .map((n: string) => n[0])
                .join("")}
            </span>
          </div>
        </div>

        <div className="flex gap-1 mb-8 p-1 rounded-[var(--r-3)]" style={{ background: "var(--bg-2)", border: "1px solid var(--line)" }}>
          {(["account", "orders"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={[
                "flex-1 px-4 py-2.5 text-sm font-display font-semibold uppercase tracking-wide transition-colors duration-150 rounded-[var(--r-2)]",
                tab === t
                  ? "bg-[var(--brand-magenta)] text-white shadow-sm"
                  : "text-[var(--fg-2)] hover:text-[var(--fg-0)]",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {t === "account" ? "Dados pessoais" : "Pedidos"}
            </button>
          ))}
        </div>

        {/* ── Account Tab ───────────────────────────────────────────────── */}
        {tab === "account" && (
          userLoading ? <ProfileSkeleton /> :
          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <section className="card p-6">
              <h2 className="t-eyebrow" style={{ marginBottom: 18 }}>
                Identidade
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <Input
                    label="Nome completo"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>
                <Input
                  label="E-mail"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
                <Input
                  label="Telefone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="CPF"
                    value="***.***.***-**"
                    disabled
                    className="opacity-40 cursor-not-allowed"
                  />
                  <p className="mt-1.5 text-xs text-on-surface/30 font-body">
                    O CPF não pode ser alterado após o cadastro.
                  </p>
                </div>
              </div>
            </section>

            <section className="card p-6">
              <h2 className="t-eyebrow" style={{ marginBottom: 18 }}>
                Segurança
              </h2>
              <p className="text-sm mb-5" style={{ color: "var(--fg-2)" }}>
                Altere a senha quando estiver disponível no app; campos abaixo são placeholders de UI.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  label="Nova senha"
                  type="password"
                  placeholder="••••••••"
                />
                <Input
                  label="Confirmar nova senha"
                  type="password"
                  placeholder="••••••••"
                />
              </div>
            </section>

            <div className="flex items-center gap-4 pt-1">
              <Button type="submit" variant="primary" size="md" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? "Salvando…" : "Salvar alterações"}
              </Button>
            </div>
          </form>
        )}

        {/* ── Orders Tab ────────────────────────────────────────────────── */}
        {tab === "orders" && (
          <div className="flex flex-col gap-4">
            {ordersLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-32 card animate-pulse" style={{ opacity: 0.6 }} />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="t-eyebrow" style={{ marginBottom: 8 }}>
                  Pedidos
                </p>
                <p className="font-display text-xl uppercase tracking-wide" style={{ color: "var(--fg-2)" }}>
                  Nenhum pedido ainda
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          label={
                            order.status === "PAID"
                              ? "Pago"
                              : order.status === "PENDING"
                              ? "Pendente"
                              : order.status === "FAILED"
                              ? "Falhou"
                              : "Reembolsado"
                          }
                          variant={order.status === "PAID" ? "vibe" : "status"}
                        />
                        <span className="text-xs text-on-surface/30 font-body">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                      <p className="font-display font-bold text-sm text-on-surface tracking-tight">
                        Pedido #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-on-surface/40 font-body mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-black text-lg text-on-surface tracking-tight">
                        {formatCurrency(order.totalCents)}
                      </p>
                      <p className="text-xs text-on-surface/30 font-body">
                        {order.reservationIds.length} ingresso{order.reservationIds.length > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-outline-variant flex justify-end">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-xs font-body text-on-surface/40 hover:text-on-surface transition-colors underline underline-offset-2"
                    >
                      Ver pedido →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
