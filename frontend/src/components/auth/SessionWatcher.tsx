"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { PUBLIC_API_BASE_URL } from "@/lib/public-api-base";

/**
 * Listens for personal SSE events from the backend (/me/events) while the user
 * is logged in. The single-device policy emits `session_revoked` when the same
 * account logs in elsewhere; we clear the local store and bounce to /login.
 *
 * Reconnects with backoff if the stream drops. The HttpOnly refresh cookie
 * cannot be sent to a cross-host EventSource without `withCredentials`, so we
 * rely on the same proxy path that powers the rest of the app.
 */
export function SessionWatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((s) => s.accessToken);
  const clear = useAuthStore((s) => s.clear);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    let es: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let backoff = 1000;

    const connect = () => {
      if (cancelled) return;
      // Pass the access token via query param because EventSource lacks header support.
      // The backend's auth middleware already accepts Authorization header tokens; we
      // rely on the Next.js proxy to forward credentials. As a fallback, the cookie
      // refresh path will catch a stale session within 15 minutes.
      // PUBLIC_API_BASE_URL is relative in prod (e.g. "/api"), so new URL needs
      // a base. Resolving against window.location keeps the request same-origin
      // and lets the Next proxy forward the HttpOnly cookie.
      const url = new URL(`${PUBLIC_API_BASE_URL}/me/events`, window.location.origin);
      url.searchParams.set("access_token", accessToken);
      es = new EventSource(url.toString(), { withCredentials: true });

      es.onmessage = (ev) => {
        try {
          const payload = JSON.parse(ev.data);
          if (payload?.type === "session_revoked") {
            clear();
            es?.close();
            // Avoid loops on the login page itself.
            if (!pathname?.startsWith("/login")) {
              router.replace("/login?reason=other_device");
            }
          }
        } catch {
          // ignore malformed events
        }
      };

      es.onerror = () => {
        es?.close();
        if (cancelled) return;
        retryTimer = setTimeout(connect, backoff);
        backoff = Math.min(backoff * 2, 30000);
      };

      es.onopen = () => {
        backoff = 1000;
      };
    };

    connect();
    return () => {
      cancelled = true;
      es?.close();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [accessToken, clear, router, pathname]);

  return null;
}
