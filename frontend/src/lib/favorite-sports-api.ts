import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";
import type { SportKey } from "./sports";

interface FavoriteSportsResponse {
  sports: SportKey[];
}

async function fetchFavoriteSports(): Promise<SportKey[]> {
  const token = useAuthStore.getState().accessToken;
  if (!token) return [];
  const res = await apiFetch<FavoriteSportsResponse>("/me/favorite-sports", { accessToken: token });
  return res.sports ?? [];
}

async function saveFavoriteSports(sports: SportKey[]): Promise<SportKey[]> {
  const token = useAuthStore.getState().accessToken;
  const res = await apiFetch<FavoriteSportsResponse>("/me/favorite-sports", {
    method: "PUT",
    body: JSON.stringify({ sports }),
    accessToken: token,
  });
  return res.sports ?? [];
}

export function useFavoriteSports() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["favorite-sports"],
    queryFn: fetchFavoriteSports,
    enabled: Boolean(token),
  });
}

export function useSaveFavoriteSports() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveFavoriteSports,
    onSuccess: (sports) => {
      qc.setQueryData(["favorite-sports"], sports);
    },
  });
}
