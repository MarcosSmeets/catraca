"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Icon } from "@/components/ui/Icon";
import { SportFavoriteGrid } from "@/components/auth/SportFavoriteGrid";
import { useFavoriteSports, useSaveFavoriteSports } from "@/lib/favorite-sports-api";
import {
  useFavoriteTeams,
  useAddFavoriteTeam,
  useRemoveFavoriteTeam,
} from "@/lib/favorite-teams-api";
import { listPublicSports, listPublicTeams, type CatalogTeam } from "@/lib/admin-api";
import type { SportKey } from "@/lib/sports";
import { ApiError } from "@/lib/api";

export function PerfilInteresses() {
  const { m } = useTranslations();
  const { data: currentSports = [] } = useFavoriteSports();
  const saveSports = useSaveFavoriteSports();

  const { data: catalogSports = [] } = useQuery({
    queryKey: ["catalog-sports", "public"],
    queryFn: listPublicSports,
    staleTime: 60_000,
  });

  const { data: favoriteTeams = [] } = useFavoriteTeams();
  const addTeam = useAddFavoriteTeam();
  const removeTeam = useRemoveFavoriteTeam();

  const [sports, setSports] = useState<SportKey[]>([]);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setSports(currentSports);
  }, [currentSports]);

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
      toast.success(m.account.sportsSaved);
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : m.account.saveFailedShort);
    }
  }

  // Filter the team picker by saved sports; fall back to in-flight edits when
  // the user has none saved yet so the picker isn't empty during onboarding.
  const filterSports = currentSports.length > 0 ? currentSports : sports;

  return (
    <div style={{ display: "grid", gap: 32, maxWidth: 720 }}>
      {/* Sports */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <h3 style={sectionTitle}>{m.account.favoriteSports}</h3>
            <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "4px 0 0" }}>
              {m.account.sportsIntro}
            </p>
          </div>
          {dirty && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveSports}
              disabled={saveSports.isPending}
            >
              {saveSports.isPending ? m.ui.salvando : m.common.save}
            </button>
          )}
        </div>
        <SportFavoriteGrid selected={sports} onToggle={toggleSport} />
      </section>

      {/* Teams */}
      <section>
        <h3 style={sectionTitle}>{m.account.favoriteTeams}</h3>
        <p style={{ color: "var(--fg-2)", fontSize: 13, margin: "4px 0 16px" }}>
          {m.account.teamsIntro}
        </p>

        <FavoriteTeamsList
          teams={favoriteTeams}
          onRemove={(id) =>
            removeTeam.mutateAsync(id).catch(() => toast.error(m.account.removeFailedShort))
          }
        />

        <div style={{ marginTop: 24 }}>
          {filterSports.length === 0 ? (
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
              {m.account.pickSportFirst}
            </div>
          ) : (
            <TeamPicker
              sportSlugs={filterSports}
              favoriteIds={new Set(favoriteTeams.map((t) => t.id))}
              sportLabels={Object.fromEntries(catalogSports.map((s) => [s.slug, s.label]))}
              onAdd={(id) =>
                addTeam.mutateAsync(id).catch(() => toast.error(m.account.addFailedShort))
              }
              onRemove={(id) =>
                removeTeam.mutateAsync(id).catch(() => toast.error(m.account.removeFailedShort))
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}

function FavoriteTeamsList({
  teams,
  onRemove,
}: {
  teams: { id: string; name: string; city?: string; logoUrl?: string; shortName?: string }[];
  onRemove: (id: string) => void;
}) {
  const { m } = useTranslations();
  if (teams.length === 0) {
    return (
      <div
        style={{
          padding: 16,
          background: "var(--bg-2)",
          border: "1px dashed var(--line)",
          borderRadius: 10,
          color: "var(--fg-2)",
          textAlign: "center",
          fontSize: 13,
        }}
      >
        {m.account.noFavoriteTeams}
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {teams.map((t) => (
        <div
          key={t.id}
          style={{
            display: "grid",
            gridTemplateColumns: "auto 1fr auto",
            alignItems: "center",
            gap: 12,
            padding: "10px 14px",
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: 10,
          }}
        >
          <TeamAvatar team={t} size={36} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
            {t.city && (
              <div style={{ color: "var(--fg-2)", fontSize: 12 }}>{t.city}</div>
            )}
          </div>
          <button
            type="button"
            aria-label={m.account.removeTeam}
            className="btn btn-ghost"
            onClick={() => onRemove(t.id)}
          >
            <Icon.trash size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

function TeamPicker({
  sportSlugs,
  favoriteIds,
  sportLabels,
  onAdd,
  onRemove,
}: {
  sportSlugs: string[];
  favoriteIds: Set<string>;
  sportLabels: Record<string, string>;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const { m } = useTranslations();
  const [query, setQuery] = useState("");

  const teamsQuery = useQuery({
    queryKey: ["public-teams", "all", [...sportSlugs].sort().join(",")],
    queryFn: async () => {
      const all = await Promise.all(
        sportSlugs.map((slug) => listPublicTeams({ sport: slug }).catch(() => [])),
      );
      return all.flat();
    },
    staleTime: 30_000,
  });

  const teams = teamsQuery.data ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.city ?? "").toLowerCase().includes(q) ||
        (t.shortName ?? "").toLowerCase().includes(q),
    );
  }, [teams, query]);

  const grouped = useMemo(() => {
    const by = new Map<string, CatalogTeam[]>();
    for (const t of filtered) {
      const arr = by.get(t.sportSlug) ?? [];
      arr.push(t);
      by.set(t.sportSlug, arr);
    }
    return Array.from(by.entries());
  }, [filtered]);

  if (teamsQuery.isLoading) {
    return (
      <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>{m.ui.carregandoTimes}</p>
    );
  }

  if (teams.length === 0) {
    return (
      <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
        {m.account.noTeamsForSports}
      </p>
    );
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <input
        className="input"
        placeholder={m.account.searchTeams}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {grouped.length === 0 && (
        <p style={{ color: "var(--fg-2)", fontSize: 13, margin: 0 }}>
          {m.account.noTeamsFound}
        </p>
      )}
      {grouped.map(([sportSlug, items]) => (
        <div key={sportSlug} style={{ display: "grid", gap: 8 }}>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 11,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--fg-2)",
              fontWeight: 600,
            }}
          >
            {sportLabels[sportSlug] ?? sportSlug}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 8,
            }}
          >
            {items.map((t) => {
              const fav = favoriteIds.has(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => (fav ? onRemove(t.id) : onAdd(t.id))}
                  aria-pressed={fav}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    background: fav ? "var(--bg-3)" : "var(--bg-1)",
                    border: `1px solid ${fav ? "transparent" : "var(--line)"}`,
                    borderRadius: 10,
                    textAlign: "left",
                    cursor: "pointer",
                    color: "inherit",
                    transition: "background .15s, border-color .15s",
                  }}
                >
                  <TeamAvatar team={t} size={32} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {t.name}
                    </div>
                    {t.city && (
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--fg-2)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {t.city}
                      </div>
                    )}
                  </div>
                  <span
                    aria-hidden
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: fav ? "var(--brand-magenta)" : "transparent",
                      border: fav ? "none" : "1px solid var(--line)",
                      color: fav ? "white" : "var(--fg-2)",
                    }}
                  >
                    <Icon.check size={12} stroke={fav ? 3 : 2} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TeamAvatar({
  team,
  size,
}: {
  team: { name: string; shortName?: string; logoUrl?: string };
  size: number;
}) {
  if (team.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={team.logoUrl}
        alt=""
        style={{
          width: size,
          height: size,
          borderRadius: 8,
          objectFit: "cover",
          background: "var(--bg-2)",
        }}
      />
    );
  }
  const initials = (team.shortName || team.name).slice(0, 3).toUpperCase();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        display: "grid",
        placeItems: "center",
        background: "var(--bg-3)",
        fontSize: Math.round(size * 0.32),
        fontWeight: 700,
        color: "var(--fg-1)",
      }}
    >
      {initials}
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
