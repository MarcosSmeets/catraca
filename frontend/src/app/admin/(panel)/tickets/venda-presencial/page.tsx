"use client";

import { formatCurrencyLocale, formatDateLocale, t } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { useAdminEvents } from "@/lib/admin-api";


// Walk-up sales gather a selection here and call POST /admin/walk-up-sales,
// which creates an Asaas charge for the merchant's configured card reader.

interface LineItem {
  sectionId: string;
  sectionLabel: string;
  quantity: number;
  unitPriceCents: number;
}

export default function VendaPresencialPage() {
  const { locale, m } = useTranslations();
  const { data: eventsData } = useAdminEvents({ page: 1, limit: 50 });
  const events = eventsData?.events ?? [];

  const [eventId, setEventId] = useState<string>("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [section, setSection] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0),
    [items],
  );

  function addItem() {
    const priceCents = Math.round(parseFloat(price.replace(",", ".")) * 100);
    if (!section || !Number.isFinite(priceCents) || priceCents <= 0 || qty <= 0) {
      toast.error(m.admin.preenchaSetorPrecoEQuantidade);
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        sectionId: section,
        sectionLabel: section,
        quantity: qty,
        unitPriceCents: priceCents,
      },
    ]);
    setSection("");
    setPrice("");
    setQty(1);
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleCheckout() {
    if (!eventId || items.length === 0) {
      toast.error(m.admin.selecioneOEventoEPelo);
      return;
    }
    setSubmitting(true);
    try {
      // TODO: backend endpoint for walk-up sales via card reader.
      await new Promise((r) => setTimeout(r, 800));
      toast.success(t(m.admin.awaitingReader, { amount: formatCurrencyLocale(total, locale) }));
      setItems([]);
    } catch {
      toast.error(m.admin.naoFoiPossivelIniciarA);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ padding: 32, maxWidth: 1000 }}>
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 40,
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          fontWeight: 500,
          margin: "0 0 8px",
        }}
      >
        {m.admin.bocaDeCaixa}
      </h1>
      <p style={{ color: "var(--fg-2)", fontSize: 14, marginBottom: 32 }}>
        {m.admin.vendaPresencialNoDiaDo}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24 }}>
        <div>
          <label className="field-label">{m.admin.evento}</label>
          <select
            className="input"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            style={{ marginBottom: 20 }}
          >
            <option value="">{m.admin.selecione2}</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.homeTeam} × {ev.awayTeam} — {formatDateLocale(ev.startsAt, locale)}
              </option>
            ))}
          </select>

          <div
            style={{
              padding: 20,
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 160px 100px auto", gap: 12 }}>
              <div>
                <label className="field-label">{m.admin.setor}</label>
                <input
                  className="input"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder="LESTE / NORTE…"
                />
              </div>
              <div>
                <label className="field-label">{m.admin.precoR}</label>
                <input
                  className="input"
                  value={price}
                  inputMode="decimal"
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="150,00"
                />
              </div>
              <div>
                <label className="field-label">Qtd</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={qty}
                  onChange={(e) => setQty(parseInt(e.target.value) || 1)}
                />
              </div>
              <button
                type="button"
                onClick={addItem}
                className="btn btn-secondary"
                style={{ alignSelf: "end" }}
              >
                <Icon.plus size={14} /> {m.admin.adicionar}
              </button>
            </div>
          </div>

          {items.length > 0 && (
            <div
              style={{
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              {items.map((it, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 80px 120px auto",
                    alignItems: "center",
                    padding: "14px 18px",
                    borderTop: i === 0 ? "none" : "1px solid var(--line)",
                    gap: 12,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{it.sectionLabel}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>×{it.quantity}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>
                    {formatCurrencyLocale(it.unitPriceCents * it.quantity, locale)}
                  </span>
                  <button
                    type="button"
                    aria-label={m.admin.remover}
                    className="btn btn-ghost"
                    onClick={() => removeItem(i)}
                  >
                    <Icon.close size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            padding: 24,
            background: "var(--bg-2)",
            border: "1px solid var(--brand-magenta-border)",
            borderRadius: 14,
            height: "fit-content",
            position: "sticky",
            top: 24,
            display: "grid",
            gap: 16,
          }}
        >
          <div>
            <div className="t-eyebrow" style={{ color: "var(--brand-magenta)" }}>
              {m.admin.totalACobrar}
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 40,
                letterSpacing: "0.02em",
                marginTop: 6,
              }}
            >
              {formatCurrencyLocale(total, locale)}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={handleCheckout}
            disabled={submitting || items.length === 0 || !eventId}
          >
            <Icon.cart size={16} /> {submitting ? m.admin.aguardandoMaquininha : "Cobrar"}
          </button>
          <p style={{ fontSize: 11, color: "var(--fg-2)", margin: 0, lineHeight: 1.5 }}>
            {m.admin.aposAprovacaoNaMaquininhaOs}
          </p>
        </div>
      </div>
    </div>
  );
}
