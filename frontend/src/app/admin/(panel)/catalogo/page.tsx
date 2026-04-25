"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Input } from "@/components/ui";
import {
  adminCreateLeague,
  adminCreateSport,
  adminListLeagues,
  adminListSports,
  adminPatchLeague,
  adminPatchSport,
  type CatalogSport,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";

const ICON_OPTIONS = [
  "football",
  "basketball",
  "volleyball",
  "futsal",
  "tennis",
  "swim",
  "spark",
];

export default function CatalogoPage() {
  const qc = useQueryClient();
  const [selectedSport, setSelectedSport] = useState<CatalogSport | null>(null);

  const { data: sports } = useQuery({
    queryKey: ["catalog-sports", "admin"],
    queryFn: adminListSports,
  });

  const sportsList = sports ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">Catálogo</h1>
        <p className="text-on-surface/50 font-body text-sm mt-1">
          Esportes e ligas disponíveis para criação de eventos.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <SportsPanel
          sports={sportsList}
          selected={selectedSport}
          onSelect={setSelectedSport}
          onChanged={() => qc.invalidateQueries({ queryKey: ["catalog-sports"] })}
        />
        <LeaguesPanel
          sport={selectedSport}
          onChanged={() => {
            if (selectedSport) {
              qc.invalidateQueries({ queryKey: ["catalog-leagues", "admin", selectedSport.id] });
            }
          }}
        />
      </div>
    </div>
  );
}

function SportsPanel({
  sports,
  selected,
  onSelect,
  onChanged,
}: {
  sports: CatalogSport[];
  selected: CatalogSport | null;
  onSelect: (s: CatalogSport) => void;
  onChanged: () => void;
}) {
  const [slug, setSlug] = useState("");
  const [label, setLabel] = useState("");
  const [icon, setIcon] = useState("spark");
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: adminCreateSport,
    onSuccess: () => {
      setSlug("");
      setLabel("");
      setIcon("spark");
      setError(null);
      onChanged();
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : "Erro ao criar esporte."),
  });

  const toggle = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      adminPatchSport(id, { active }),
    onSuccess: () => onChanged(),
  });

  return (
    <section className="bg-surface-low rounded-md p-5 flex flex-col gap-4">
      <h2 className="font-display font-bold text-lg text-on-surface">Esportes</h2>

      <div className="flex flex-col divide-y divide-outline-variant/40">
        {sports.length === 0 && (
          <p className="text-sm text-on-surface/50 font-body py-2">Nenhum esporte cadastrado.</p>
        )}
        {sports.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={[
              "flex items-center justify-between py-2.5 px-2 -mx-2 rounded-sm text-left transition-colors",
              selected?.id === s.id ? "bg-surface-lowest" : "hover:bg-surface-lowest/60",
            ].join(" ")}
          >
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-sm text-on-surface">{s.label}</span>
              <span className="text-xs text-on-surface/40 font-body">{s.slug}</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggle.mutate({ id: s.id, active: !s.active });
              }}
              className={[
                "text-xs font-body px-2 py-1 rounded-sm",
                s.active ? "bg-success/10 text-success" : "bg-on-surface/10 text-on-surface/60",
              ].join(" ")}
            >
              {s.active ? "ativo" : "inativo"}
            </button>
          </button>
        ))}
      </div>

      <div className="border-t border-outline-variant/40 pt-4 flex flex-col gap-3">
        <h3 className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
          Novo esporte
        </h3>
        <Input
          label="Slug (ex: handebol)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <Input label="Nome" value={label} onChange={(e) => setLabel(e.target.value)} />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            Ícone
          </label>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent"
          >
            {ICON_OPTIONS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-error font-body">{error}</p>}
        <Button
          type="button"
          variant="primary"
          disabled={!slug || !label || create.isPending}
          onClick={() =>
            create.mutate({ slug, label, icon, colorToken: `--sport-${slug}` })
          }
        >
          {create.isPending ? "Salvando..." : "Adicionar esporte"}
        </Button>
      </div>
    </section>
  );
}

function LeaguesPanel({
  sport,
  onChanged,
}: {
  sport: CatalogSport | null;
  onChanged: () => void;
}) {
  const { data: leagues } = useQuery({
    queryKey: ["catalog-leagues", "admin", sport?.id],
    queryFn: () => adminListLeagues({ sportId: sport!.id }),
    enabled: !!sport,
  });

  const [slug, setSlug] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: adminCreateLeague,
    onSuccess: () => {
      setSlug("");
      setLabel("");
      setError(null);
      onChanged();
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : "Erro ao criar liga."),
  });

  const toggle = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      adminPatchLeague(id, { active }),
    onSuccess: () => onChanged(),
  });

  if (!sport) {
    return (
      <section className="bg-surface-low rounded-md p-5 flex items-center justify-center">
        <p className="text-sm text-on-surface/50 font-body">
          Selecione um esporte para gerenciar as ligas.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-surface-low rounded-md p-5 flex flex-col gap-4">
      <div>
        <h2 className="font-display font-bold text-lg text-on-surface">Ligas — {sport.label}</h2>
        <p className="text-xs text-on-surface/50 font-body">
          Defina as competições que aparecem para esse esporte.
        </p>
      </div>

      <div className="flex flex-col divide-y divide-outline-variant/40">
        {(leagues ?? []).length === 0 && (
          <p className="text-sm text-on-surface/50 font-body py-2">Nenhuma liga cadastrada.</p>
        )}
        {(leagues ?? []).map((l) => (
          <div key={l.id} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-3">
              <span className="font-display font-semibold text-sm text-on-surface">{l.label}</span>
              <span className="text-xs text-on-surface/40 font-body">{l.slug}</span>
            </div>
            <button
              type="button"
              onClick={() => toggle.mutate({ id: l.id, active: !l.active })}
              className={[
                "text-xs font-body px-2 py-1 rounded-sm",
                l.active ? "bg-success/10 text-success" : "bg-on-surface/10 text-on-surface/60",
              ].join(" ")}
            >
              {l.active ? "ativo" : "inativo"}
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-outline-variant/40 pt-4 flex flex-col gap-3">
        <h3 className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
          Nova liga
        </h3>
        <Input
          label="Slug (ex: serie-b)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <Input
          label="Nome"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        {error && <p className="text-sm text-error font-body">{error}</p>}
        <Button
          type="button"
          variant="primary"
          disabled={!slug || !label || create.isPending}
          onClick={() =>
            create.mutate({ sportId: sport.id, slug, label })
          }
        >
          {create.isPending ? "Salvando..." : "Adicionar liga"}
        </Button>
      </div>
    </section>
  );
}
