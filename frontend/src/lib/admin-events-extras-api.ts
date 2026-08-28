import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAdminAuthStore } from "@/store/admin-auth";

function token() {
  return useAdminAuthStore.getState().adminToken;
}

export interface SalesTier {
  id: string;
  eventId: string;
  name: string;
  order: number;
  startsAt: string;
  endsAt?: string;
  discountPercent?: number;
  capacity?: number;
  active: boolean;
}

export interface CreateSalesTierRequest {
  name: string;
  order: number;
  startsAt: string;
  endsAt?: string;
  discountPercent?: number;
  capacity?: number;
}

async function listTiers(eventId: string): Promise<SalesTier[]> {
  return apiFetch<SalesTier[]>(`/admin/events/${eventId}/tiers`, { accessToken: token() });
}

async function createTier(eventId: string, data: CreateSalesTierRequest): Promise<SalesTier> {
  return apiFetch<SalesTier>(`/admin/events/${eventId}/tiers`, {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token(),
  });
}

async function deleteTier(eventId: string, tierId: string): Promise<void> {
  return apiFetch<void>(`/admin/events/${eventId}/tiers/${tierId}`, {
    method: "DELETE",
    accessToken: token(),
  });
}

export interface PromoCode {
  id: string;
  eventId: string;
  code: string;
  kind: "percent" | "fixed" | "courtesy";
  value: number;
  uses: number;
  maxUses?: number;
  expiresAt?: string;
  active: boolean;
}

export interface CreatePromoCodeRequest {
  code: string;
  kind: PromoCode["kind"];
  value: number;
  maxUses?: number;
  expiresAt?: string;
}

async function listPromoCodes(eventId: string): Promise<PromoCode[]> {
  return apiFetch<PromoCode[]>(`/admin/events/${eventId}/promo-codes`, { accessToken: token() });
}

async function createPromoCode(
  eventId: string,
  data: CreatePromoCodeRequest,
): Promise<PromoCode> {
  return apiFetch<PromoCode>(`/admin/events/${eventId}/promo-codes`, {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token(),
  });
}

async function deletePromoCode(eventId: string, id: string): Promise<void> {
  return apiFetch<void>(`/admin/events/${eventId}/promo-codes/${id}`, {
    method: "DELETE",
    accessToken: token(),
  });
}

export interface PayoutSummary {
  currency: string;
  grossCents: number;
  feeCents: number;
  refundCents: number;
  netCents: number;
  pendingPayoutCents: number;
  paidPayoutCents: number;
}

export interface Payout {
  id: string;
  amountCents: number;
  eventId: string;
  provider: string;
  currency: string;
  status: "pending" | "processing" | "paid" | "failed" | "reversed";
  failureCode?: string;
  createdAt: string;
  updatedAt: string;
}

async function fetchPayoutSummary(): Promise<PayoutSummary> {
  const response = await apiFetch<{ items: PayoutSummary[] }>("/admin/finance/summary", { accessToken: token() });
  return response.items[0] ?? { currency: "BRL", grossCents: 0, feeCents: 0, refundCents: 0, netCents: 0, pendingPayoutCents: 0, paidPayoutCents: 0 };
}

async function listPayouts(): Promise<Payout[]> {
  const response = await apiFetch<{ items: Payout[] }>("/admin/finance/payouts", { accessToken: token() });
  return response.items;
}

export function useSalesTiers(eventId: string | undefined) {
  return useQuery({
    queryKey: ["admin-tiers", eventId],
    queryFn: () => listTiers(eventId as string),
    enabled: Boolean(eventId),
  });
}

export function useCreateSalesTier(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSalesTierRequest) => createTier(eventId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-tiers", eventId] }),
  });
}

export function useDeleteSalesTier(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tierId: string) => deleteTier(eventId, tierId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-tiers", eventId] }),
  });
}

export function usePromoCodes(eventId: string | undefined) {
  return useQuery({
    queryKey: ["admin-promo", eventId],
    queryFn: () => listPromoCodes(eventId as string),
    enabled: Boolean(eventId),
  });
}

export function useCreatePromoCode(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromoCodeRequest) => createPromoCode(eventId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-promo", eventId] }),
  });
}

export function useDeletePromoCode(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePromoCode(eventId, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-promo", eventId] }),
  });
}

export function usePayoutSummary() {
  return useQuery({ queryKey: ["admin-payout-summary"], queryFn: fetchPayoutSummary });
}

export function usePayouts() {
  return useQuery({ queryKey: ["admin-payouts"], queryFn: listPayouts });
}
