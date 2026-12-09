# Catraca

**A sports ticketing marketplace for Brazil, covering primary sales, safe fan-to-fan resale and QR-code venue entry.**

Brazilian sports tickets are spread across team websites, clunky checkouts and stadium box offices, and many smaller clubs have no online ticketing at all. Catraca puts those events in one place. Fans discover, buy, transfer and resell tickets. Organizers publish events, manage inventory and run gate operations. Neither side has to build a platform of its own.

## Features

**For fans**
- Event discovery across sports, leagues, teams, venues and organizers
- Seat and section selection, with time-limited reservations during checkout
- Payments with **Pix** and credit card
- Digital tickets with **rotating, signed QR codes** for venue entry
- Ticket transfers, refunds and **platform-managed resale**, capped at 150% of face value
- Orders, favorites, notifications and profile management
- Portuguese (pt-BR) and English UI

**For organizers**
- Organization onboarding and member management
- Venue, event catalog and ticket inventory administration
- Sales, finance and metrics dashboards
- Gate scanning for event staff

## Tech stack

| Layer | Technology |
|---|---|
| Back end | Go, chi router, pgx, sqlc, golang-migrate, zerolog |
| Database | PostgreSQL 16 |
| Cache / locks / events | Redis 7 (keyspace notifications) |
| Front end | Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Zustand |
| Payments | Asaas (Pix, credit card) behind a provider router, with Stripe as a market-gated route |
| Real time | Server-Sent Events |
| Testing | Go `testing` + testify, mockery, testcontainers (Postgres), Playwright + axe-core |
| Infrastructure | Docker Compose, Railway |

## Architecture

The back end follows a layered, clean-architecture layout. The domain has no dependencies on the outside world, and infrastructure plugs in through interfaces.

```
backend/
├── cmd/                 # Entry points: api, seed, scraper
├── internal/
│   ├── domain/          # Entities, repository interfaces, domain services, error codes
│   ├── usecase/         # Application logic: event, order, reservation, ticket, resale, ...
│   ├── handler/         # HTTP handlers, DTOs, middleware, SSE hub
│   ├── infra/           # Postgres (sqlc), Redis, Asaas, JWT, QR signing, crypto, scraper
│   └── worker/          # Background workers
├── migrations/          # Versioned SQL migrations
└── test/                # Mocks and factories
frontend/
└── src/                 # Next.js App Router, components, i18n messages (pt-BR, en)
```

### Design highlights

- **Seat reservations with Redis TTLs.** A seat lock is a Redis key with an expiry. A worker subscribes to keyspace expiry events, releases the reservation in Postgres and pushes the change to connected clients over SSE, so seat maps update live.
- **Reliable payment webhooks.** Incoming Asaas webhooks are written to an inbox table first and processed by a worker. Processing is idempotent, so retries and duplicate deliveries are safe.
- **Provider routing that fails closed.** Payment providers are chosen by country and currency. An unconfigured or unsupported market is rejected instead of silently falling back to another currency.
- **Anti-screenshot tickets.** While a ticket is open, the buyer's device holds an SSE connection and receives a fresh HMAC-signed QR payload before the previous one expires, so a screenshot stops working.
- **Privacy by design.** Sensitive personal data such as CPF and phone numbers are peppered or encrypted at rest, following Brazil's privacy law (LGPD).
- **Type-safe SQL.** Queries live in `.sql` files and are compiled to Go with sqlc, with no ORM magic at runtime.

## Getting started

### Prerequisites
- Docker and Docker Compose
- Go (see `backend/go.mod`) and Node.js, to run the services outside Docker

### Run with Docker

```bash
docker compose up --build
```

This starts PostgreSQL, Redis and the API on `http://localhost:8080`. Set `APP_SEED=true` to load sample data.

### Run the front end

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

### Run the back end locally

```bash
cd backend
cp .env.example .env
make migrate/up
make seed      # optional sample data
make run
```

## Tests

```bash
cd backend
make test          # all tests, with the race detector
make test/unit     # domain and use cases
make test/int      # infrastructure and handlers (testcontainers)

cd ../frontend
npm test           # i18n, auth-flow and scanner accessibility checks
```

## Author

Built by **Marcos Smeets**: [LinkedIn](https://www.linkedin.com/in/marcossmeets/)
