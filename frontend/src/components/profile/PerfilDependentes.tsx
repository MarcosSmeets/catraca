"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import {
  useDependents,
  useCreateDependent,
  useDeleteDependent,
  type Dependent,
} from "@/lib/dependents-api";

const RELATIONSHIPS: Array<{ value: Dependent["relationship"]; label: string }> = [
  { value: "child", label: "Filho(a)" },
  { value: "elderly", label: "Idoso(a)" },
  { value: "spouse", label: "Cônjuge" },
  { value: "other", label: "Outro" },
];

function formatCpf(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function PerfilDependentes() {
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
    if (!form.name.trim() || cpfDigits.length !== 11 || !form.birthDate) {
      toast.error("Preencha todos os campos.");
      return;
    }
    try {
      await create.mutateAsync({
        name: form.name.trim(),
        cpf: cpfDigits,
        birthDate: form.birthDate,
        relationship: form.relationship,
      });
      toast.success("Dependente cadastrado.");
      setShowForm(false);
      setForm({ name: "", cpf: "", birthDate: "", relationship: "child" });
    } catch {
      toast.error("Não foi possível cadastrar o dependente.");
    }
  }

  async function handleRemove(id: string) {
    try {
      await remove.mutateAsync(id);
      toast.success("Dependente removido.");
    } catch {
      toast.error("Não foi possível remover o dependente.");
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
            Cadastre filhos, idosos ou cônjuge para compra de meia-entrada.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((v) => !v)}
        >
          <Icon.plus size={14} /> Adicionar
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
              <label className="field-label">Nome completo</label>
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
              <label className="field-label">Data de nascimento</label>
              <input
                type="date"
                className="input"
                value={form.birthDate}
                onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="field-label">Relação</label>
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
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={create.isPending}>
              {create.isPending ? "Salvando…" : "Cadastrar"}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div style={{ color: "var(--fg-2)", fontSize: 13 }}>Carregando…</div>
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
          Nenhum dependente cadastrado ainda.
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
                aria-label="Remover dependente"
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
