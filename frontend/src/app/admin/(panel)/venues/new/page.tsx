"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, Input } from "@/components/ui";
import { adminCreateVenue } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";

const STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA",
  "MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN",
  "RS","RO","RR","SC","SP","SE","TO",
];
const COUNTRIES = [
  { code: "BR", label: "Brasil", timeZone: "America/Sao_Paulo" },
  { code: "ZA", label: "South Africa", timeZone: "Africa/Johannesburg" },
] as const;

export default function NewVenuePage() {
  const { m } = useTranslations();
  const router = useRouter();
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [countryCode, setCountryCode] = useState("BR");
  const [postalCode, setPostalCode] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [timeZone, setTimeZone] = useState("America/Sao_Paulo");
  const [capacity, setCapacity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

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
    if (!state) next.state = m.admin.ufEObrigatorio;
    if (!postalCode.trim()) next.postalCode = m.admin.postalCodeRequired;
    if (!addressLine1.trim()) next.addressLine1 = m.admin.addressRequired;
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
            const country = COUNTRIES.find((item) => item.code === e.target.value) ?? COUNTRIES[0];
            setCountryCode(country.code); setTimeZone(country.timeZone); setState("");
          }} className="w-full bg-surface-lowest px-4 py-3 text-sm text-on-surface font-body rounded-sm border border-outline-variant focus:outline-none focus:border-accent">
            {COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.label}</option>)}
          </select>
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
          <label className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">
            {countryCode === "BR" ? "Estado (UF)" : m.admin.provinceLabel}
          </label>
          <select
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
            {(countryCode === "BR" ? STATES : ["EC", "FS", "GP", "KZN", "LP", "MP", "NC", "NW", "WC"]).map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
          {errors.state && (
            <span className="text-xs text-error font-body">{errors.state}</span>
          )}
        </div>
        <Input label={m.admin.addressLabel} value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} error={errors.addressLine1} />
        <Input label={m.admin.addressLine2Optional} value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />
        <Input label={m.admin.postalCodeLabel} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} error={errors.postalCode} />
        <Input label={m.admin.timezoneLabel} value={timeZone} onChange={(e) => setTimeZone(e.target.value)} error={errors.timeZone} aria-describedby="venue-time-zone-help" />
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
          <Button type="submit" variant="primary" disabled={isPending}>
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
