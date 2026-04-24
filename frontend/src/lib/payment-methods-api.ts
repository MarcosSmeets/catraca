import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface PaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface CreatePaymentMethodRequest {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isPrimary?: boolean;
}

async function listPaymentMethods(): Promise<PaymentMethod[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<PaymentMethod[]>("/me/payment-methods", { accessToken: token });
}

async function createPaymentMethod(data: CreatePaymentMethodRequest): Promise<PaymentMethod> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<PaymentMethod>("/me/payment-methods", {
    method: "POST",
    body: JSON.stringify(data),
    accessToken: token,
  });
}

async function deletePaymentMethod(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  await apiFetch<void>(`/me/payment-methods/${id}`, {
    method: "DELETE",
    accessToken: token,
  });
}

async function setPrimaryPaymentMethod(id: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  await apiFetch<void>(`/me/payment-methods/${id}/primary`, {
    method: "POST",
    accessToken: token,
  });
}

export function usePaymentMethods() {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["payment-methods"],
    queryFn: listPaymentMethods,
    enabled: Boolean(token),
  });
}

export function useAddPaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createPaymentMethod,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payment-methods"] }),
  });
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deletePaymentMethod,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payment-methods"] }),
  });
}

export function useSetPrimaryPaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setPrimaryPaymentMethod,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payment-methods"] }),
  });
}
