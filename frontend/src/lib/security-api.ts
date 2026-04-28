import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface Session {
  id: string;
  device: string;
  location?: string;
  ip?: string;
  lastSeenAt: string;
  current: boolean;
}

async function listSessions(): Promise<Session[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Session[]>("/users/me/sessions", { accessToken: token });
}

async function revokeSession(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/users/me/sessions/${id}`, {
    method: "DELETE",
    accessToken: token,
  });
}

async function revokeAllSessions(): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>("/users/me/sessions", {
    method: "DELETE",
    accessToken: token,
  });
}

export function useSessions() {
  return useQuery({ queryKey: ["sessions"], queryFn: listSessions });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: revokeSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  });
}

export function useRevokeAllSessions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: revokeAllSessions,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  });
}
