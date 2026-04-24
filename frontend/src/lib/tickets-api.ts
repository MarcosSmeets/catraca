import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";
import type { Ticket } from "./mock-data";

// List tickets for authenticated user — backend: GET /me/tickets
async function fetchTickets(): Promise<Ticket[]> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Ticket[]>("/me/tickets", { accessToken: token });
}

export type TicketScope = "upcoming" | "past";

export interface PaginatedTickets {
  tickets: Ticket[];
  total: number;
  page: number;
  limit: number;
}

async function fetchTicketsPage(
  scope: TicketScope,
  page: number,
  limit: number,
): Promise<PaginatedTickets> {
  const token = useAuthStore.getState().accessToken;
  const qs = new URLSearchParams({
    scope,
    page: String(page),
    limit: String(limit),
  });
  return apiFetch<PaginatedTickets>(`/me/tickets/page?${qs.toString()}`, {
    accessToken: token,
  });
}

// Get a single ticket — backend: GET /me/tickets/{id}
async function fetchTicket(id: string): Promise<Ticket> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<Ticket>(`/me/tickets/${id}`, { accessToken: token });
}

export function useTickets() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["tickets"],
    queryFn: fetchTickets,
    enabled: !!accessToken,
  });
}

export function useTicketsPage(scope: TicketScope, page: number, limit: number) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["tickets-page", scope, page, limit],
    queryFn: () => fetchTicketsPage(scope, page, limit),
    enabled: !!accessToken,
  });
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ["ticket", id],
    queryFn: () => fetchTicket(id),
    enabled: !!id,
  });
}
