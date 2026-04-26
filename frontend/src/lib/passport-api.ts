import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAuthStore } from "@/store/auth";

export interface PassportBadge {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconUrl?: string;
  earnedAt?: string;
  progress?: number;
  target?: number;
}

export interface PassportStats {
  gamesAttended: number;
  venuesVisited: number;
  sportsTried: number;
  favoriteSport?: string;
  bestStreakDays?: number;
}

export interface PassportEntry {
  ticketId: string;
  at: string;
  event: { homeTeam: string; awayTeam: string; league: string };
  venue: string;
}

async function fetchPassport(): Promise<{
  stats: PassportStats;
  badges: PassportBadge[];
  history: PassportEntry[];
}> {
  const token = useAuthStore.getState().accessToken;
  return apiFetch("/me/passport", { accessToken: token });
}

async function fetchWrapped(year: number) {
  const token = useAuthStore.getState().accessToken;
  return apiFetch<{
    year: number;
    highlights: Array<{ title: string; value: string; accent: string }>;
    topVenue?: string;
    topRival?: string;
    shareImageUrl?: string;
  }>(`/me/passport/wrapped/${year}`, { accessToken: token });
}

export function usePassport() {
  return useQuery({ queryKey: ["passport"], queryFn: fetchPassport });
}

export function useWrapped(year: number) {
  return useQuery({ queryKey: ["wrapped", year], queryFn: () => fetchWrapped(year) });
}
