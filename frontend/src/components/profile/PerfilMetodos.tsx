"use client";

import { t } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  usePaymentMethods,
  useAddPaymentMethod,
  useDeletePaymentMethod,
  useSetPrimaryPaymentMethod,
} from "@/lib/payment-methods-api";
import { toast } from "sonner";

const BRANDS = ["Visa", "Mastercard", "Elo", "American Express", "Hipercard"];

export function PerfilMetodos() {
  const { m } = useTranslations();
  const { data: cards = [], isLoading } = usePaymentMethods();
  const add = useAddPaymentMethod();
  const del = useDeletePaymentMethod();
  const setPrimary = useSetPrimaryPaymentMethod();

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ brand: "Visa", last4: "", expMonth: "", expYear: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.last4.length !== 4) {
      toast.error(m.account.last4Required);
      return;
    }
    const month = parseInt(form.expMonth, 10);
    const year = parseInt(form.expYear, 10);
    if (!month || month < 1 || month > 12 || !year || year < 2024 || year > 2099) {
      toast.error(m.account.expiryInvalid);
      return;
    }
    try {
      await add.mutateAsync({
        brand: form.brand,
        last4: form.last4,
        expMonth: month,
        expYear: year,
        isPrimary: cards.length === 0,
      });
      toast.success(m.account.cardAdded);
      setShowAdd(false);
      setForm({ brand: "Visa", last4: "", expMonth: "", expYear: "" });
    } catch {
      toast.error(m.account.cardAddFailed);
    }
  }

  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 720 }}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 22 }}>
          <div>
            <div className="t-eyebrow">{m.account.section}</div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 26,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                marginTop: 4,
              }}
            >
              {m.account.paymentMethods}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginLeft: "auto" }}
            onClick={() => setShowAdd((v) => !v)}
          >
            <Icon.plus size={14} /> {showAdd ? m.common.cancel : m.account.newCard}
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleSubmit}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 110px 90px 90px auto",
              gap: 12,
              marginBottom: 20,
              padding: 16,
              background: "var(--bg-1)",
              borderRadius: 12,
              border: "1px solid var(--line)",
              alignItems: "end",
            }}
          >
            <div>
              <label className="field-label">Bandeira</label>
              <select
                className="select"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              >
                {BRANDS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Final</label>
              <input
                className="input"
                value={form.last4}
                onChange={(e) => setForm({ ...form, last4: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                placeholder="0000"
                style={{ fontFamily: "var(--font-mono)" }}
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="field-label">{m.account.month}</label>
              <input
                className="input"
                value={form.expMonth}
                onChange={(e) => setForm({ ...form, expMonth: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                placeholder="MM"
                style={{ fontFamily: "var(--font-mono)" }}
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="field-label">{m.ui.ano}</label>
              <input
                className="input"
                value={form.expYear}
                onChange={(e) => setForm({ ...form, expYear: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                placeholder="AAAA"
                style={{ fontFamily: "var(--font-mono)" }}
                inputMode="numeric"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={add.isPending}>
              {m.common.save}
            </button>
          </form>
        )}

        {isLoading && <p style={{ color: "var(--fg-3)", fontSize: 13 }}>{m.ui.carregando}</p>}

        {!isLoading && cards.length === 0 && !showAdd && (
          <p style={{ color: "var(--fg-2)", fontSize: 13 }}>
            {m.account.noCards}
          </p>
        )}

        <div style={{ display: "grid", gap: 12 }}>
          {cards.map((c) => (
            <div
              key={c.id}
              style={{
                display: "grid",
                gridTemplateColumns: "60px 1fr auto auto auto",
                gap: 16,
                alignItems: "center",
                padding: "16px 20px",
                background: "var(--bg-1)",
                borderRadius: 12,
                border: c.isPrimary ? "1px solid var(--brand-magenta-border)" : "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 36,
                  borderRadius: 6,
                  background:
                    c.brand.toLowerCase() === "visa"
                      ? "oklch(0.3 0.15 260)"
                      : c.brand.toLowerCase() === "mastercard"
                        ? "oklch(0.4 0.18 30)"
                        : "oklch(0.25 0 0)",
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--font-display)",
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  color: "white",
                  textTransform: "uppercase",
                }}
              >
                {c.brand.slice(0, 4)}
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, letterSpacing: "0.1em" }}>
                  •••• {c.last4}
                </div>
                <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2, fontFamily: "var(--font-mono)" }}>
                  {c.brand} · Expira {String(c.expMonth).padStart(2, "0")}/{String(c.expYear).slice(-2)}
                </div>
              </div>
              {c.isPrimary ? (
                <span className="badge badge-magenta-soft">Principal</span>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPrimary.mutate(c.id)}
                  style={{ color: "var(--fg-2)" }}
                >
                  Tornar principal
                </button>
              )}
              <span style={{ width: 1 }} />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  if (confirm(t(m.account.removeCardConfirm, { brand: c.brand, last4: c.last4 }))) {
                    del.mutate(c.id);
                  }
                }}
                style={{ color: "var(--fg-2)" }}
                aria-label={m.account.removeCard}
              >
                <Icon.trash size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
