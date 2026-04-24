import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAdminAuthStore } from "@/store/admin-auth";

function token() {
  return useAdminAuthStore.getState().adminToken;
}

export interface GateOccupancy {
  gateId: string;
  gateLabel: string;
  sectionLabel?: string;
  capacity: number;
  checkedIn: number;
  avgScanSeconds: number;
  queueLength?: number;
  status: "ok" | "slow" | "congested" | "idle";
  updatedAt: string;
}

export interface LiveOccupancyResponse {
  eventId: string;
  totalCapacity: number;
  totalCheckedIn: number;
  avgEntryTimeSeconds: number;
  gates: GateOccupancy[];
}

async function fetchLiveOccupancy(eventId: string): Promise<LiveOccupancyResponse> {
  return apiFetch<LiveOccupancyResponse>(`/admin/events/${eventId}/live-occupancy`, {
    accessToken: token(),
  });
}

export interface SuspiciousActivity {
  id: string;
  kind:
    | "velocity_anomaly"
    | "multi_cpf_same_device"
    | "resale_price_breach"
    | "bot_signup"
    | "captcha_failure";
  severity: "low" | "medium" | "high";
  subject: string;
  context: string;
  at: string;
  resolved: boolean;
}

async function fetchSuspiciousActivity(): Promise<SuspiciousActivity[]> {
  return apiFetch<SuspiciousActivity[]>("/admin/audit/suspicious", { accessToken: token() });
}

export function useLiveOccupancy(eventId: string | undefined) {
  return useQuery({
    queryKey: ["live-occupancy", eventId],
    queryFn: () => fetchLiveOccupancy(eventId as string),
    enabled: Boolean(eventId),
    refetchInterval: 5000,
  });
}

export function useSuspiciousActivity() {
  return useQuery({
    queryKey: ["suspicious"],
    queryFn: fetchSuspiciousActivity,
    refetchInterval: 10_000,
  });
}
