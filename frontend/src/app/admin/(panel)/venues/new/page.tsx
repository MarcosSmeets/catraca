"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, Input } from "@/components/ui";
import { adminCreateVenue } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { useMarkets, useMarketCapabilities } from "@/lib/markets-api";

export default function NewVenuePage() {
  const { m } = useTranslations();
  const router = useRouter();
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const { data: markets, isLoading: marketsLoading, isError: marketsError } = useMarkets();
  // Country and time zone are answered by the market catalog, and it answers
  // late. Storing only what the operator picked — and falling back to the
  // catalog until they pick — keeps that answer from having to be copied into
  // state once the fetch lands.
  const [countryChoice, setCountryChoice] = useState("");
  const defaultMarket = markets?.find((market) => market.catalogEnabled) ?? markets?.[0];
  const countryCode = countryChoice || defaultMarket?.countryCode || "";
  const { data: capabilities } = useMarketCapabilities(countryCode);
  const [postalCode, setPostalCode] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [timeZoneChoice, setTimeZoneChoice] = useState("");
  const [capacity, setCapacity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const administrativeArea = capabilities?.addressFields.find((field) => field.key === "administrativeArea");

  // The select can only ever offer a zone this country actually has, so a pick
  // left over from the previous country falls back instead of being submitted.
  const timeZones =
    capabilities?.timeZones ??
    markets?.find((market) => market.countryCode === countryCode)?.timeZones ??
    [];
  const timeZone = timeZones.includes(timeZoneChoice) ? timeZoneChoice : (timeZones[0] ?? "");

  const { mutate, isPending } = useMutation({
    mutationFn: adminCreateVenue,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-venues"] });
      router.push("/admin/venues");
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : m.admin.erroAoCadastrarEstadio;
      setErrors({ api: msg });
    },
  });

  function validate() {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = m.admin.nomeEObrigatorio;
    if (!city.trim()) next.city = m.admin.cidadeEObrigatoria;
    if (!countryCode) next.countryCode = m.admin.countryLabel;
    if (administrativeArea?.required && !state) next.state = m.admin.ufEObrigatorio;
    if (capabilities?.addressFields.find((field) => field.key === "postalCode")?.required && !postalCode.trim()) next.postalCode = m.admin.postalCodeRequired;
    if (capabilities?.addressFields.find((field) => field.key === "addressLine1")?.required && !addressLine1.trim()) next.addressLine1 = m.admin.addressRequired;
    if (!timeZone) next.timeZone = m.admin.timezoneRequired;
    const cap = parseInt(capacity, 10);
    if (!capacity || isNaN(cap) || cap <= 0) next.capacity = m.admin.capacidadeDeveSerUmNumero;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    mutate({
      name, city, state, capacity: parseInt(capacity, 10), countryCode,
      administrativeArea: state, postalCode, addressLine1,
      addressLine2: addressLine2 || undefined, timeZone,
    });
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <div>
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">
          {m.admin.novoEstadio}
        </h1>
        <p className="text-on-surface/50 font-body text-sm mt-1">
          {m.admin.preenchaOsDadosDoEstadio}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="venue-country" className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">{m.admin.countryLabel}</label>
          <select id="venue-country" value={countryCode} onChange={(e) => {
            setCountryChoice(e.target.value); setTimeZoneChoice(""); setState("");
          }} className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent">
            <option value="" disabled>{marketsLoading ? "…" : m.admin.selecione}</option>
            {markets?.filter((market) => market.catalogEnabled).map((market) => <option key={market.countryCode} value={market.countryCode}>{market.countryCode}</option>)}
          </select>
          {marketsError && <span className="text-xs text-error font-body">{m.admin.erroAoCadastrarEstadio}</span>}
        </div>
        <Input
          label={m.admin.nome}
          placeholder="Arena XYZ"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <Input
          label={m.admin.cidade}
          placeholder={m.admin.saoPaulo}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          error={errors.city}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="venue-administrative-area" className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            {administrativeArea?.label ?? m.admin.provinceLabel}
          </label>
          {administrativeArea?.options?.length ? <select
            id="venue-administrative-area"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={[
              "w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body",
              "rounded-sm border border-outline-variant",
              "focus:outline-none focus:border-accent transition-colors duration-150",
              errors.state ? "border-error" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <option value="">{m.admin.selecione}</option>
            {administrativeArea.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select> : <input id="venue-administrative-area" className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent" value={state} onChange={(event) => setState(event.target.value)} />}
          {errors.state && (
            <span className="text-xs text-error font-body">{errors.state}</span>
          )}
        </div>
        <Input label={m.admin.addressLabel} value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} error={errors.addressLine1} />
        <Input label={m.admin.addressLine2Optional} value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />
        <Input label={m.admin.postalCodeLabel} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} error={errors.postalCode} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="venue-time-zone" className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">{m.admin.timezoneLabel}</label>
          <select id="venue-time-zone" value={timeZone} onChange={(event) => setTimeZoneChoice(event.target.value)} aria-describedby="venue-time-zone-help" className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent">
            <option value="">{m.admin.selecione}</option>
            {timeZones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
          </select>
          {errors.timeZone && <span className="text-xs text-error font-body">{errors.timeZone}</span>}
        </div>
        <p id="venue-time-zone-help" className="-mt-4 text-xs text-on-surface/50 font-body">{m.admin.ianaTimezoneHint}</p>
        <Input
          label={m.admin.capacidade}
          type="number"
          placeholder="45000"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          error={errors.capacity}
          min={1}
        />

        {errors.api && (
          <p className="text-sm font-body text-error bg-error/5 px-4 py-3 rounded-sm">
            {errors.api}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" variant="primary" disabled={isPending || marketsLoading || marketsError || !capabilities}>
            {isPending ? m.admin.saving : m.admin.cadastrarEstadio2}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            disabled={isPending}
          >
            {m.admin.cancelar}
          </Button>
        </div>
      </form>
    </div>
  );
}
