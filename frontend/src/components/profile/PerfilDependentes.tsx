"use client";

import type { Messages } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  useDependents,
  useCreateDependent,
  useDeleteDependent,
  type Dependent,
} from "@/lib/dependents-api";

function relationships(m: Messages): Array<{ value: Dependent["relationship"]; label: string }> {
  return [
    { value: "child", label: m.account.relationChild },
    { value: "elderly", label: m.account.relationElderly },
    { value: "spouse", label: m.account.relationSpouse },
    { value: "other", label: m.account.relationOther },
  ];
}

function formatCpf(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatBirthDate(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function birthDateToIso(display: string): string | null {
  const m = display.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mo, y] = m;
  const iso = `${y}-${mo}-${d}`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.getFullYear() < 1900 || parsed > new Date()) return null;
  return iso;
}

export function PerfilDependentes() {
  const { m } = useTranslations();
  const RELATIONSHIPS = relationships(m);
  const { data: dependents = [], isLoading } = useDependents();
  const create = useCreateDependent();
  const remove = useDeleteDependent();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    cpf: "",
    birthDate: "",
    relationship: "child" as Dependent["relationship"],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cpfDigits = form.cpf.replace(/\D/g, "");
    if (!form.name.trim() || cpfDigits.length !== 11) {
      toast.error(m.account.dependentsInvalid);
      return;
    }
    const iso = birthDateToIso(form.birthDate);
    if (!iso) {
      toast.error(m.account.dependentsBadDate);
      return;
    }
    try {
      await create.mutateAsync({
        name: form.name.trim(),
        cpf: cpfDigits,
        birthDate: iso,
        relationship: form.relationship,
      });
      toast.success("Dependente cadastrado.");
      setShowForm(false);
      setForm({ name: "", cpf: "", birthDate: "", relationship: "child" });
    } catch {
      toast.error(m.account.dependentsAddFailed);
    }
  }

  async function handleRemove(id: string) {
    try {
      await remove.mutateAsync(id);
      toast.success(m.ui.dependenteRemovido);
    } catch {
      toast.error(m.account.dependentsRemoveFailed);
    }
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 24, textTransform: "uppercase", letterSpacing: "0.02em", margin: 0, fontWeight: 500 }}>
            Dependentes
          </h3>
          <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "6px 0 0" }}>
            {m.account.dependentsIntro}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((v) => !v)}
        >
          <Icon.plus size={14} /> {m.common.add}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            padding: 20,
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: 12,
            display: "grid",
            gap: 12,
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label className="field-label">{m.auth.nameLabel}</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="field-label">CPF</label>
              <input
                className="input"
                value={form.cpf}
                placeholder="000.000.000-00"
                onChange={(e) => setForm((f) => ({ ...f, cpf: formatCpf(e.target.value) }))}
                style={{ fontFamily: "var(--font-mono)" }}
              />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label className="field-label">{m.ui.dataDeNascimento}</label>
              <input
                className="input"
                value={form.birthDate}
                placeholder="dd/mm/aaaa"
                inputMode="numeric"
                onChange={(e) => setForm((f) => ({ ...f, birthDate: formatBirthDate(e.target.value) }))}
                style={{ fontFamily: "var(--font-mono)" }}
                maxLength={10}
              />
            </div>
            <div>
              <label className="field-label">{m.account.relation}</label>
              <select
                className="input"
                value={form.relationship}
                onChange={(e) =>
                  setForm((f) => ({ ...f, relationship: e.target.value as Dependent["relationship"] }))
                }
              >
                {RELATIONSHIPS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              {m.common.cancel}
            </button>
            <button type="submit" className="btn btn-primary" disabled={create.isPending}>
              {create.isPending ? m.ui.salvando : m.account.register}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div style={{ color: "var(--fg-2)", fontSize: 13 }}>{m.ui.carregando}</div>
      ) : dependents.length === 0 ? (
        <div
          style={{
            padding: 32,
            background: "var(--bg-2)",
            border: "1px dashed var(--line)",
            borderRadius: 12,
            textAlign: "center",
            color: "var(--fg-2)",
            fontSize: 14,
          }}
        >
          {m.account.dependentsEmpty}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {dependents.map((d) => (
            <div
              key={d.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 3 }}>
                  {formatCpf(d.cpf)} ·{" "}
                  {RELATIONSHIPS.find((r) => r.value === d.relationship)?.label ?? d.relationship}
                </div>
              </div>
              <button
                type="button"
                aria-label={m.account.removeDependent}
                className="btn btn-ghost"
                onClick={() => handleRemove(d.id)}
                disabled={remove.isPending}
              >
                <Icon.trash size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
