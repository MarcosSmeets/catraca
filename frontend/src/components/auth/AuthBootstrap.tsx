"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { PUBLIC_API_BASE_URL } from "@/lib/public-api-base";

/**
 * Reconciles the persisted auth store with the HttpOnly refresh_token cookie on app boot.
 * Without this, localStorage outlives the 7-day refresh cookie and the UI shows a phantom
 * logged-in state until the user hits a server-gated route (/checkout, /tickets, ...) and
 * gets bounced to /login by the middleware.
 *
 * Calls /auth/refresh directly (not via apiFetch) to avoid apiFetch's 401-handler redirecting
 * to /login — here we want to silently clear the store, not bounce the user.
 */
export function AuthBootstrap() {
  useEffect(() => {
    const { user, accessToken, setAuth, clear } = useAuthStore.getState();
    // Only reconcile when the access token is missing — that's the actual
    // phantom-login state (localStorage user outlived the cookie). When the
    // token is already present (fresh login, normal reload), an immediate
    // /auth/refresh racing the first /me/* requests can tear render state and
    // surface the browser's neterror page.
    if (!user || accessToken) return;

    const controller = new AbortController();
    fetch(`${PUBLIC_API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        if (res.ok) {
          const data = (await res.json()) as { accessToken: string };
          setAuth(user, data.accessToken);
        } else if (res.status === 401) {
          clear();
        }
        // Other statuses (5xx, network) leave the store untouched — likely transient.
      })
      .catch(() => {
        // Network error — keep state, will reconcile on next API call.
      });

    return () => controller.abort();
  }, []);

  return null;
}
