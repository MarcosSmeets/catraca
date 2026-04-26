import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type FavoriteEntityKind = "event" | "team" | "venue";

export interface Favorite {
  id: string;
  entityKind: FavoriteEntityKind;
  entityId: string;
  label: string;
  subtitle?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface PriceAlert {
  id: string;
  eventId: string;
  eventLabel: string;
  maxPriceCents: number;
  channels: Array<"email" | "push" | "sms">;
  createdAt: string;
  triggeredAt?: string;
}

async function listFavorites(): Promise<Favorite[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Favorite[]>("/me/favorites", { accessToken: token });
}

async function addFavorite(data: { entityKind: FavoriteEntityKind; entityId: string }): Promise<Favorite> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Favorite>("/me/favorites", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

async function removeFavorite(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/me/favorites/${id}`, { method: "DELETE", accessToken: token });
}

async function listAlerts(): Promise<PriceAlert[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<PriceAlert[]>("/me/price-alerts", { accessToken: token });
}

async function createAlert(data: {
  eventId: string;
  maxPriceCents: number;
  channels: Array<"email" | "push" | "sms">;
}): Promise<PriceAlert> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<PriceAlert>("/me/price-alerts", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

async function deleteAlert(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/me/price-alerts/${id}`, { method: "DELETE", accessToken: token });
}

export function useFavorites() {
  return useQuery({ queryKey: ["favorites"], queryFn: listFavorites });
}

export function useAddFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addFavorite,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorites"] }),
  });
}

export function useRemoveFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: removeFavorite,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorites"] }),
  });
}

export function usePriceAlerts() {
  return useQuery({ queryKey: ["price-alerts"], queryFn: listAlerts });
}

export function useCreatePriceAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAlert,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["price-alerts"] }),
  });
}

export function useDeletePriceAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAlert,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["price-alerts"] }),
  });
}
