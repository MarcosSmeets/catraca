import { PUBLIC_API_BASE_URL } from "./public-api-base";

export function applePassUrl(ticketId: string): string {
  return `${PUBLIC_API_BASE_URL}/tickets/${ticketId}/apple-pass`;
}

export function googlePassUrl(ticketId: string): string {
  return `${PUBLIC_API_BASE_URL}/tickets/${ticketId}/google-pass`;
}

export function detectPlatform(): "apple" | "google" | "other" {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod|Macintosh/.test(ua)) return "apple";
  if (/Android/.test(ua)) return "google";
  return "other";
}
