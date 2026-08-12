# Catraca — Frontend

Next.js (App Router) app for the Catraca ticket marketplace.

## Getting started

1. Copy environment template and adjust if needed:

   ```bash
   cp .env.example .env.local
   ```

   - Browser requests always use the same-origin `/api` route. [`app/api/[[...path]]/route.ts`](src/app/api/[[...path]]/route.ts) proxies to Go and forwards `Set-Cookie`, so `refresh_token` belongs to the frontend host and middleware can protect `/tickets`, `/cart`, etc.
   - **`BACKEND_URL`**: direct URL of the Go API (e.g. `http://localhost:8080`) — server-side only.

2. Run the Go API (see repo root / `backend`) on the port matching `BACKEND_URL`.

3. Start Next:

   ```bash
   npm install
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Production (e.g. Railway)

Set on the **frontend** service:

- `BACKEND_URL` = internal URL of the Go service (e.g. `http://<service>.railway.internal:8080`)

After changing this, users should sign in once again so `refresh_token` is issued on the correct host. See root [CLAUDE.md](../CLAUDE.md) §14 for the full env picture.
