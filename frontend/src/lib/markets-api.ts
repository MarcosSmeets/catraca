import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";

export interface CountryOption {
  code: string;
  name: string;
}

export interface AddressFieldCapability {
  key: "addressLine1" | "addressLine2" | "city" | "administrativeArea" | "postalCode";
  label?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
}

export interface DocumentCapability {
  type: string;
  label: string;
  required: boolean;
}

export interface MarketCapabilities {
  countryCode: string;
  countryName: string;
  currency: string;
  minorUnit: 0 | 2 | 3;
  defaultLocale?: "pt-BR" | "en";
  timeZones: string[];
  addressFields: AddressFieldCapability[];
  documents: DocumentCapability[];
  /** Document types this country accepts for payouts, e.g. ["cpf", "cnpj"]. */
  payoutDocuments: string[];
  catalogEnabled: boolean;
  checkoutEnabled: boolean;
  paymentsEnabled: boolean;
  payoutsEnabled: boolean;
  resaleEnabled: boolean;
  paymentMethods: string[];
}

export interface EventCapabilities extends MarketCapabilities {
  eventId: string;
  buyerCountryCode?: string;
}

function unwrap<T>(value: T[] | Record<string, T[]> | undefined, key: string): T[] {
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value[key])) return value[key];
  return [];
}

interface PublicMarketWire {
  countryCode: string;
  countryName: string;
  minorUnit?: 0 | 2 | 3;
  config: {
    defaultCurrency: string;
    defaultLocale?: "pt-BR" | "en";
    timeZones?: string[];
    address?: { postalCodeRequired?: boolean; administrativeAreaRequired?: boolean };
    documents?: { checkout?: string[]; payout?: string[] };
    capabilities?: Partial<Pick<MarketCapabilities, "catalogEnabled" | "checkoutEnabled" | "paymentsEnabled" | "payoutsEnabled" | "resaleEnabled">>;
  };
  paymentMethods?: string[];
}

function normalizeMarket(value: PublicMarketWire): MarketCapabilities {
  const flags = value.config.capabilities ?? {};
  return {
    countryCode: value.countryCode,
    countryName: value.countryName,
    currency: value.config.defaultCurrency,
    minorUnit: value.minorUnit ?? 2,
    defaultLocale: value.config.defaultLocale,
    timeZones: value.config.timeZones ?? [],
    addressFields: [
      { key: "addressLine1", required: true },
      { key: "addressLine2", required: false },
      { key: "city", required: true },
      { key: "administrativeArea", required: value.config.address?.administrativeAreaRequired ?? false },
      { key: "postalCode", required: value.config.address?.postalCodeRequired ?? false },
    ],
    documents: (value.config.documents?.checkout ?? []).map((type) => {
      const normalized = type.toUpperCase();
      return { type: normalized, label: normalized, required: true };
    }),
    payoutDocuments: (value.config.documents?.payout ?? []).map((type) => type.toLowerCase()),
    catalogEnabled: flags.catalogEnabled ?? false,
    checkoutEnabled: flags.checkoutEnabled ?? false,
    paymentsEnabled: flags.paymentsEnabled ?? false,
    payoutsEnabled: flags.payoutsEnabled ?? false,
    resaleEnabled: flags.resaleEnabled ?? false,
    paymentMethods: value.paymentMethods ?? [],
  };
}

export async function listCountries(): Promise<CountryOption[]> {
  const response = await apiFetch<CountryOption[] | { items: CountryOption[] }>("/countries");
  return unwrap(response, "items");
}

export async function listMarkets(): Promise<MarketCapabilities[]> {
  const response = await apiFetch<PublicMarketWire[] | { items: PublicMarketWire[] }>("/markets");
  return unwrap(response, "items").map(normalizeMarket);
}

export async function getMarketCapabilities(countryCode: string): Promise<MarketCapabilities> {
  const response = await apiFetch<PublicMarketWire>(`/markets/${encodeURIComponent(countryCode)}/capabilities`);
  return normalizeMarket(response);
}

export async function getEventCapabilities(eventId: string, countryCode: string, buyerCountryCode?: string): Promise<EventCapabilities> {
  const query = new URLSearchParams({ eventId, countryCode });
  if (buyerCountryCode) query.set("buyerCountryCode", buyerCountryCode);
  const response = await apiFetch<PublicMarketWire>(`/capabilities?${query}`);
  return { ...normalizeMarket(response), eventId, buyerCountryCode };
}

export function useCountries() {
  return useQuery({ queryKey: ["countries"], queryFn: listCountries, staleTime: 24 * 60 * 60 * 1000 });
}

export function useMarkets() {
  return useQuery({ queryKey: ["markets"], queryFn: listMarkets, staleTime: 5 * 60 * 1000 });
}

export function useMarketCapabilities(countryCode?: string) {
  return useQuery({
    queryKey: ["market-capabilities", countryCode],
    queryFn: () => getMarketCapabilities(countryCode!),
    enabled: !!countryCode,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useEventCapabilities(eventId?: string, countryCode?: string, buyerCountryCode?: string) {
  return useQuery({
    queryKey: ["event-capabilities", eventId, countryCode, buyerCountryCode],
    queryFn: () => getEventCapabilities(eventId!, countryCode!, buyerCountryCode),
    enabled: !!eventId && !!countryCode,
    retry: false,
    staleTime: 30 * 1000,
  });
}
