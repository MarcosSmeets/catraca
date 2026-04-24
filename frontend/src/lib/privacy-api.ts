import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface DataExportJob {
  id: string;
  status: "queued" | "processing" | "ready" | "failed";
  requestedAt: string;
  completedAt?: string;
  downloadUrl?: string;
  expiresAt?: string;
}

async function requestDataExport(): Promise<DataExportJob> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<DataExportJob>("/users/me/data-export", {
    method: "POST",
    accessToken: token,
  });
}

async function fetchDataExport(): Promise<DataExportJob | null> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<DataExportJob | null>("/users/me/data-export", {
    accessToken: token,
  });
}

async function deleteAccount(confirmation: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>("/users/me", {
    method: "DELETE",
    body: JSON.stringify({ confirmation }),
    accessToken: token,
  });
}

export function useDataExport() {
  return useQuery({ queryKey: ["data-export"], queryFn: fetchDataExport });
}

export function useRequestDataExport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: requestDataExport,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["data-export"] }),
  });
}

export function useDeleteAccount() {
  return useMutation({ mutationFn: deleteAccount });
}
