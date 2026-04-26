import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface FavoriteTeam {
  id: string;
  sportSlug: string;
  leagueSlug?: string;
  slug: string;
  name: string;
  shortName?: string;
  city?: string;
  logoUrl?: string;
}

async function fetchFavoriteTeams(): Promise<FavoriteTeam[]> {
  const token = useAuthStore.getState().accessToken;
  if (!token) return [];
  const res = await apiFetch<{ teams: FavoriteTeam[] }>("/me/favorite-teams", {
    accessToken: token,
  });
  return res.teams ?? [];
}

async function addFavoriteTeam(teamId: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  await apiFetch<void>(`/me/favorite-teams/${teamId}`, {
    method: "POST",
    accessToken: token,
  });
}

async function removeFavoriteTeam(teamId: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  await apiFetch<void>(`/me/favorite-teams/${teamId}`, {
    method: "DELETE",
    accessToken: token,
  });
}

export function useFavoriteTeams() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["favorite-teams"],
    queryFn: fetchFavoriteTeams,
    enabled: Boolean(token),
  });
}

export function useAddFavoriteTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addFavoriteTeam,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorite-teams"] }),
  });
}

export function useRemoveFavoriteTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: removeFavoriteTeam,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favorite-teams"] }),
  });
}
