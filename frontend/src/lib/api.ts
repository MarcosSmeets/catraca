import { useAuthStore } from "@/store/auth";
import { PUBLIC_API_BASE_URL } from "@/lib/public-api-base";

const API_BASE_URL = PUBLIC_API_BASE_URL;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: unknown,
    /**
     * Stable error code from the API envelope. Prefer this over `message` when
     * showing anything to a person: `message` is English-only server text,
     * while the code resolves to a translated sentence via `resolveApiError`.
     */
    public readonly code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends RequestInit {
  accessToken?: string | null;
  /** Internal flag — prevents infinite retry loop on refresh failure. */
  _retry?: boolean;
}

async function parseError(res: Response): Promise<{ message: string; data?: unknown; code?: string }> {
  let message = res.statusText;
  let data: unknown;
  let code: string | undefined;
  try {
    const body = await res.json();
    message = body.message ?? body.error ?? message;
    code = typeof body.code === "string" ? body.code : undefined;
    data = body;
  } catch {
    // use statusText fallback
  }
  return { message, data, code };
}

/** Bearer token for the request. Omit to use the latest token from the auth store (avoids stale closures after refresh). Pass null to skip Authorization. */
function resolveAccessToken(accessToken: string | null | undefined): string | null {
  if (accessToken === null) {
    return null;
  }
  if (accessToken !== undefined) {
    return accessToken;
  }
  return useAuthStore.getState().accessToken;
}

export async function apiFetch<T>(
  path: string,
  { accessToken, _retry, ...options }: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const bearer = resolveAccessToken(accessToken);
  if (bearer) {
    headers["Authorization"] = `Bearer ${bearer}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // Auto-refresh on 401
  if (res.status === 401 && !_retry) {
    try {
      const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json() as { accessToken: string };
        const store = useAuthStore.getState();
        if (store.user) {
          store.setAuth(store.user, data.accessToken);
        } else {
          useAuthStore.setState({ accessToken: data.accessToken });
        }
        // Retry with fresh token; omit accessToken so later polls use updated store
        return apiFetch<T>(path, {
          ...options,
          accessToken: undefined,
          _retry: true,
        });
      }
    } catch {
      // refresh failed — fall through to throw 401
    }

    // Only bounce to /login if there was an active session that just expired.
    // Without prior auth, a 401 means a private endpoint was hit by mistake on a
    // public page — surface it as an error instead of hijacking the navigation.
    const hadSession = useAuthStore.getState().user !== null;
    useAuthStore.getState().clear();
    if (hadSession && typeof window !== "undefined") {
      // Defer the hard navigation so React can finish the current render.
      // Navigating synchronously while a render is in flight aborts the
      // document load and Chrome/Firefox surface a generic neterror page.
      const target = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
      queueMicrotask(() => {
        window.location.href = target;
      });
    }
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  if (!res.ok) {
    const { message, data, code } = await parseError(res);
    throw new ApiError(res.status, message, data, code);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
