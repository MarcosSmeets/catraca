"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Input } from "@/components/ui";
import {
  adminCreateEvent,
  adminListVenues,
  listPublicLeagues,
  listPublicSports,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { useAdminAuthStore } from "@/store/admin-auth";

export default function NewEventPage() {
  const { m } = useTranslations();
  const router = useRouter();
  const qc = useQueryClient();
  const isPlatformAdmin = useAdminAuthStore((state) => state.adminUser?.role) === "platform_admin";

  const { data: venuesData } = useQuery({
    queryKey: ["admin-venues", { limit: 100 }],
    queryFn: () => adminListVenues({ limit: 100 }),
  });
  const venues = venuesData?.venues;

  // Public catalog endpoints: the admin ones are platform_admin-only and every
  // organizer needs to pick a sport/league when creating an event.
  const { data: sports } = useQuery({
    queryKey: ["catalog-sports", "public"],
    queryFn: listPublicSports,
  });

  const [title, setTitle] = useState("");
  const [sport, setSport] = useState("");
  const [league, setLeague] = useState("");
  const [leagueMode, setLeagueMode] = useState<"select" | "custom">("select");

  const { data: leagues } = useQuery({
    queryKey: ["catalog-leagues", "public", sport],
    queryFn: () => listPublicLeagues(sport),
    enabled: !!sport,
  });
  const [venueId, setVenueId] = useState("");
  const [startsAtLocal, setStartsAtLocal] = useState("");
  const [endsAtLocal, setEndsAtLocal] = useState("");
  // A road race or a meet has no opponent, and sells entries by category
  // instead of by seat. Default to the historical shape: a seated match.
  const [format, setFormat] = useState<"MATCH" | "SINGLE">("MATCH");
  const [seatingMode, setSeatingMode] = useState<"RESERVED" | "GENERAL">("RESERVED");
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [serviceFeePercent, setServiceFeePercent] = useState("8");
  const [vibeChipsRaw, setVibeChipsRaw] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { mutate, isPending } = useMutation({
    mutationFn: adminCreateEvent,
    onSuccess: (event) => {
      qc.invalidateQueries({ queryKey: ["admin-events"] });
      router.push(`/admin/events/${event.id}`);
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : m.admin.erroAoCriarEvento;
      setErrors({ api: msg });
    },
  });

  function validate() {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = m.admin.tituloEObrigatorio;
    if (!sport) next.sport = m.admin.esporteEObrigatorio;
    if (!league.trim()) next.league = m.admin.ligaEObrigatoria;
    if (!venueId) next.venueId = m.admin.estadioEObrigatorio;
    if (!startsAtLocal) next.startsAt = m.admin.dataHoraSaoObrigatorias;
    if (!endsAtLocal) next.endsAt = m.admin.dataHoraSaoObrigatorias;
    if (startsAtLocal && endsAtLocal && endsAtLocal <= startsAtLocal) {
      next.endsAt = m.admin.eventEndAfterStart;
    }
    const selectedVenue = venues?.find((venue) => venue.id === venueId);
    if (venueId && !selectedVenue?.timeZone) next.venueId = m.admin.venueTimezoneRequired;
    if (format === "MATCH") {
      if (!homeTeam.trim()) next.homeTeam = m.admin.timeDaCasaEObrigatorio;
      if (!awayTeam.trim()) next.awayTeam = m.admin.timeVisitanteEObrigatorio;
    }
    const fee = parseFloat(serviceFeePercent);
    if (isNaN(fee) || fee < 0 || fee > 100) next.serviceFeePercent = m.admin.taxaEntre0E100;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const vibeChips = vibeChipsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const selectedVenue = venues?.find((venue) => venue.id === venueId);
    if (!selectedVenue?.timeZone) return;
    mutate({
      title,
      sport,
      league,
      venueId,
      startsAtLocal,
      endsAtLocal,
      timeZone: selectedVenue.timeZone,
      format,
      seatingMode,
      homeTeam: format === "MATCH" ? homeTeam : "",
      awayTeam: format === "MATCH" ? awayTeam : "",
      imageUrl,
      serviceFeePercent: parseFloat(serviceFeePercent),
      vibeChips,
    });
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">
          {m.admin.novoEvento}
        </h1>
        <p className="text-on-surface/50 font-body text-sm mt-1">
          {m.admin.oEventoECriadoEm}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Input
          label={m.admin.titulo}
          placeholder="Final do Campeonato Brasileiro"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            {m.admin.esporte}
          </label>
          <select
            value={sport}
            onChange={(e) => {
              setSport(e.target.value);
              setLeague("");
            }}
            className={[
              "w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body",
              "rounded-sm border border-outline-variant",
              "focus:outline-none focus:border-accent transition-colors duration-150",
              errors.sport ? "border-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <option value="">{m.admin.selecione}</option>
            {sports?.filter((s) => s.active).map((s) => (
              <option key={s.id} value={s.slug}>
                {s.label}
              </option>
            ))}
          </select>
          {errors.sport && <span className="text-xs text-error font-body">{errors.sport}</span>}
          {isPlatformAdmin && (
            <p className="text-xs text-on-surface/40 font-body">
              {m.admin.naoEncontrouCadastreEm} <a className="underline" href="/admin/catalogo">{m.admin.catalogo}</a>.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            {m.admin.ligaCompeticao}
          </label>
          {leagueMode === "select" ? (
            <select
              value={league}
              onChange={(e) => setLeague(e.target.value)}
              disabled={!sport}
              className={[
                "w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body",
                "rounded-sm border border-outline-variant",
                "focus:outline-none focus:border-accent transition-colors duration-150",
                errors.league ? "border-error" : "",
                !sport ? "opacity-50 cursor-not-allowed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <option value="">{m.admin.selecione}</option>
              {leagues?.filter((l) => l.active).map((l) => (
                <option key={l.id} value={l.label}>
                  {l.label}
                </option>
              ))}
            </select>
          ) : (
            <Input
              placeholder={m.admin.nomeDaLiga}
              value={league}
              onChange={(e) => setLeague(e.target.value)}
              error={errors.league}
            />
          )}
          <button
            type="button"
            className="text-xs text-on-surface/60 underline self-start font-body"
            onClick={() => setLeagueMode((m) => (m === "select" ? "custom" : "select"))}
          >
            {leagueMode === "select" ? m.admin.digitarManualmente : m.admin.voltarParaALista}
          </button>
          {errors.league && leagueMode === "select" && (
            <span className="text-xs text-error font-body">{errors.league}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            {m.admin.estadio}
          </label>
          <select
            value={venueId}
            onChange={(e) => setVenueId(e.target.value)}
            className={[
              "w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body",
              "rounded-sm border border-outline-variant",
              "focus:outline-none focus:border-accent transition-colors duration-150",
              errors.venueId ? "border-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <option value="">{m.admin.selecione}</option>
            {venues?.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} — {v.city}/{v.state}
              </option>
            ))}
          </select>
          {errors.venueId && <span className="text-xs text-error font-body">{errors.venueId}</span>}
        </div>

        <fieldset className="flex flex-col gap-3" aria-describedby="event-time-zone-help">
          <legend className="sr-only">{m.admin.eventScheduleLegend}</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={`${m.admin.dataEHora} — ${m.admin.eventStartSuffix}`}
              type="datetime-local"
              value={startsAtLocal}
              onChange={(e) => setStartsAtLocal(e.target.value)}
              error={errors.startsAt}
            />
            <Input
              label={`${m.admin.dataEHora} — ${m.admin.eventEndSuffix}`}
              type="datetime-local"
              value={endsAtLocal}
              onChange={(e) => setEndsAtLocal(e.target.value)}
              error={errors.endsAt}
            />
          </div>
          <p id="event-time-zone-help" className="text-xs text-on-surface/50 font-body" aria-live="polite">
            {venues?.find((venue) => venue.id === venueId)?.timeZone
              ? m.admin.eventLocalTimeAtVenue.replace("{timeZone}", venues.find((venue) => venue.id === venueId)?.timeZone ?? "")
              : m.admin.selectVenueForTimezone}
          </p>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60 mb-1.5">
            {m.admin.eventShapeLegend}
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-format"
                className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60"
              >
                {m.admin.eventFormatLabel}
              </label>
              <select
                id="event-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as "MATCH" | "SINGLE")}
                className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent transition-colors duration-150"
              >
                <option value="MATCH">{m.admin.eventFormatMatch}</option>
                <option value="SINGLE">{m.admin.eventFormatSingle}</option>
              </select>
              <p className="text-xs text-on-surface/40 font-body">
                {format === "MATCH" ? m.admin.eventFormatMatchHelp : m.admin.eventFormatSingleHelp}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="event-seating-mode"
                className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60"
              >
                {m.admin.seatingModeLabel}
              </label>
              <select
                id="event-seating-mode"
                value={seatingMode}
                onChange={(e) => setSeatingMode(e.target.value as "RESERVED" | "GENERAL")}
                className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent transition-colors duration-150"
              >
                <option value="RESERVED">{m.admin.seatingModeReserved}</option>
                <option value="GENERAL">{m.admin.seatingModeGeneral}</option>
              </select>
              <p className="text-xs text-on-surface/40 font-body">
                {seatingMode === "RESERVED"
                  ? m.admin.seatingModeReservedHelp
                  : m.admin.seatingModeGeneralHelp}
              </p>
            </div>
          </div>
        </fieldset>

        {format === "MATCH" && (
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={m.admin.timeDaCasa}
            placeholder="Flamengo"
            value={homeTeam}
            onChange={(e) => setHomeTeam(e.target.value)}
            error={errors.homeTeam}
          />
          <Input
            label={m.admin.timeVisitante}
            placeholder="Palmeiras"
            value={awayTeam}
            onChange={(e) => setAwayTeam(e.target.value)}
            error={errors.awayTeam}
          />
        </div>
        )}

        <Input
          label={m.admin.urlDaImagemOpcional}
          placeholder="https://..."
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <Input
          label={m.admin.taxaDeServico2}
          type="number"
          placeholder="8"
          value={serviceFeePercent}
          onChange={(e) => setServiceFeePercent(e.target.value)}
          error={errors.serviceFeePercent}
          min={0}
          max={100}
          step={0.5}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label={m.admin.vibeChipsSeparadosPorVirgula}
            placeholder={m.admin.classicoDerbyDecisivo}
            value={vibeChipsRaw}
            onChange={(e) => setVibeChipsRaw(e.target.value)}
          />
          <p className="text-xs text-on-surface/40 font-body">
            {m.admin.exClassicoDecisivoEstadioLotado}
          </p>
        </div>

        {errors.api && (
          <p className="text-sm font-body text-error bg-error/5 px-4 py-3 rounded-sm">
            {errors.api}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending ? m.admin.criando2 : m.admin.criarEvento}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()} disabled={isPending}>
            {m.admin.cancelar}
          </Button>
        </div>
      </form>
    </div>
  );
}
