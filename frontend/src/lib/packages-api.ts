import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface Package {
  id: string;
  slug: string;
  name: string;
  description?: string;
  clubName: string;
  seasonYear: number;
  priceCents: number;
  originalPriceCents: number;
  installments: number;
  totalGames: number;
  includesPlayoffs?: boolean;
  assignedSeat?: {
    section: string;
    row: string;
    number: string;
  };
  events: Array<{
    id: string;
    homeTeam: string;
    awayTeam: string;
    startsAt: string;
    league: string;
  }>;
  imageUrl?: string;
}

async function listPackages(): Promise<Package[]> {
  return apiFetch<Package[]>("/packages");
}

async function getPackage(slug: string): Promise<Package> {
  return apiFetch<Package>(`/packages/${slug}`);
}

async function purchasePackage(data: {
  slug: string;
  installments?: number;
  autoRenew?: boolean;
}): Promise<{ orderId: string }> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch(`/me/packages`, {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

export function usePackages() {
  return useQuery({ queryKey: ["packages"], queryFn: listPackages });
}

export function usePackage(slug: string | undefined) {
  return useQuery({
    queryKey: ["package", slug],
    queryFn: () => getPackage(slug as string),
    enabled: Boolean(slug),
  });
}

export function usePurchasePackage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: purchasePackage,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["packages"] }),
  });
}
