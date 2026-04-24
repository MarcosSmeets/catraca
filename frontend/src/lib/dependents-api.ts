import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface Dependent {
  id: string;
  name: string;
  cpf: string;
  birthDate: string;
  relationship: "child" | "elderly" | "spouse" | "other";
  documentUrl?: string;
  createdAt: string;
}

export interface CreateDependentRequest {
  name: string;
  cpf: string;
  birthDate: string;
  relationship: Dependent["relationship"];
}

async function listDependents(): Promise<Dependent[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Dependent[]>("/users/me/dependents", { accessToken: token });
}

async function createDependent(data: CreateDependentRequest): Promise<Dependent> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Dependent>("/users/me/dependents", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

async function deleteDependent(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<void>(`/users/me/dependents/${id}`, {
    method: "DELETE",
    accessToken: token,
  });
}

export function useDependents() {
  return useQuery({ queryKey: ["dependents"], queryFn: listDependents });
}

export function useCreateDependent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createDependent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dependents"] }),
  });
}

export function useDeleteDependent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteDependent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dependents"] }),
  });
}
