"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { SportFavoriteGrid } from "@/components/auth/SportFavoriteGrid";
import { useFavoriteSports, useSaveFavoriteSports } from "@/lib/favorite-sports-api";
import {
  useFavorites,
  useAddFavorite,
  useRemoveFavorite,
} from "@/lib/favorites-api";
import type { SportKey } from "@/lib/sports";
import { ApiError } from "@/lib/api";

export function PerfilInteresses() {
  const { data: currentSports = [] } = useFavoriteSports();
  const saveSports = useSaveFavoriteSports();
  const { data: favorites = [] } = useFavorites();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const [sports, setSports] = useState<SportKey[]>([]);
  const [teamInput, setTeamInput] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setSports(currentSports);
  }, [currentSports]);

  const favoriteTeams = favorites.filter((f) => f.entityKind === "team");

  function toggleSport(sp: SportKey) {
    setSports((prev) => {
      const next = prev.includes(sp) ? prev.filter((s) => s !== sp) : [...prev, sp];
      setDirty(true);
      return next;
    });
  }

  async function handleSaveSports() {
    try {
      await saveSports.mutateAsync(sports);
      toast.success("Esportes salvos.");
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Falha ao salvar.");
    }
  }

  async function handleAddTeam(e: React.FormEvent) {
    e.preventDefault();
    const name = teamInput.trim();
    if (!name) return;
    // Frontend uses a slug as entityId until there's a teams endpoint.
    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    try {
      await addFavorite.mutateAsync({ entityKind: "team", entityId: slug });
      toast.success(`${name} adicionado.`);
      setTeamInput("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Falha ao adicionar.");
    }
  }

  async function handleRemoveTeam(id: string) {
    try {
      await removeFavorite.mutateAsync(id);
    } catch {
      toast.error("Falha ao remover.");
    }
  }

  return (
    <div style={{ display: "grid", gap: 32, maxWidth: 720 }}>
      {/* Sports */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <h3 style={sectionTitle}>Esportes favoritos</h3>
            <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "4px 0 0" }}>
              Priorizamos jogos dos esportes que você marca aqui no catálogo e nas notificações.
            </p>
          </div>
          {dirty && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveSports}
              disabled={saveSports.isPending}
            >
              {saveSports.isPending ? "Salvando…" : "Salvar"}
            </button>
          )}
        </div>
        <SportFavoriteGrid selected={sports} onToggle={toggleSport} />
      </section>

      {/* Teams */}
      <section>
        <h3 style={sectionTitle}>Times do coração</h3>
        <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "4px 0 16px" }}>
          Seguimos esses clubes e te avisamos quando os ingressos abrem.
        </p>

        <form onSubmit={handleAddTeam} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input
            className="input"
            value={teamInput}
            onChange={(e) => setTeamInput(e.target.value)}
            placeholder="Ex: Flamengo, Sada Cruzeiro, Minas Tênis…"
            style={{ flex: 1 }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={addFavorite.isPending || !teamInput.trim()}
          >
            <Icon.plus size={14} /> Adicionar
          </button>
        </form>

        {favoriteTeams.length === 0 ? (
          <div
            style={{
              padding: 24,
              background: "var(--bg-2)",
              border: "1px dashed var(--line)",
              borderRadius: 12,
              color: "var(--fg-2)",
              textAlign: "center",
              fontSize: 13,
            }}
          >
            Nenhum time cadastrado ainda.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {favoriteTeams.map((t) => (
              <div
                key={t.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  alignItems: "center",
                  padding: "12px 16px",
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.label}</div>
                <button
                  type="button"
                  aria-label="Remover time"
                  className="btn btn-ghost"
                  onClick={() => handleRemoveTeam(t.id)}
                >
                  <Icon.trash size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const sectionTitle: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: 20,
  textTransform: "uppercase",
  letterSpacing: "0.02em",
  fontWeight: 500,
  margin: 0,
};
