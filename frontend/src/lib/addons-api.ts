import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export type AddonKind = "parking" | "food" | "merch" | "upgrade";

export interface Addon {
  id: string;
  eventId: string;
  kind: AddonKind;
  name: string;
  description?: string;
  priceCents: number;
  inventory?: number;
  imageUrl?: string;
}

export interface AddonOrder {
  id: string;
  addonId: string;
  quantity: number;
  seat?: string;
  totalCents: number;
  status: "pending" | "confirmed" | "delivered" | "cancelled";
  createdAt: string;
}

async function listAddons(eventId: string, kind?: AddonKind): Promise<Addon[]> {
  const qs = kind ? `?kind=${kind}` : "";
  return apiFetch<Addon[]>(`/events/${eventId}/addons${qs}`);
}

async function purchaseAddon(data: {
  addonId: string;
  quantity: number;
  seat?: string;
}): Promise<AddonOrder> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<AddonOrder>(`/me/addon-orders`, {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

export function useAddons(eventId: string | undefined, kind?: AddonKind) {
  return useQuery({
    queryKey: ["addons", eventId, kind],
    queryFn: () => listAddons(eventId as string, kind),
    enabled: Boolean(eventId),
  });
}

export function usePurchaseAddon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: purchaseAddon,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addons"] }),
  });
}
