package seed

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

const pgUniqueViolation = "23505"

func isAlreadyExists(err error) bool {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr.Code == pgUniqueViolation
	}
	return false
}

// Repos bundles the repositories required by the demo seeder.
type Repos struct {
	OrgRepo   repository.OrganizationRepository
	EventRepo repository.EventRepository
	VenueRepo repository.VenueRepository
	SeatRepo  repository.SeatRepository
}

// Options controls seeder behavior.
type Options struct {
	// Reset wipes existing demo events (and their dependents) before inserting.
	// Use this in dev/prod when the seeded set has changed and we want the
	// catalog to reflect the new content.
	Reset bool
}

// LoadDemoData populates the database with demo venues, events, and seats.
// When Options.Reset is true, all demo events with deterministic IDs (plus their
// seats, reservations, tickets, and resale listings) are removed first so the
// new content fully replaces the old one.
func LoadDemoData(ctx context.Context, pool *pgxpool.Pool, repos Repos, opts Options) error {
	org, err := repos.OrgRepo.GetBySlug(ctx, "legado")
	if err != nil {
		return fmt.Errorf("seed: resolve organization slug legado: %w", err)
	}

	venues := createVenues(org.ID)
	events := createEvents(venues)

	if opts.Reset {
		eventIDs := make([]uuid.UUID, len(events))
		for i, e := range events {
			eventIDs[i] = e.ID
		}
		if err := resetDemoEvents(ctx, pool, eventIDs); err != nil {
			return fmt.Errorf("seed: reset demo events: %w", err)
		}
	}

	for _, v := range venues {
		if err := repos.VenueRepo.Create(ctx, v); err != nil {
			if isAlreadyExists(err) {
				continue
			}
			return fmt.Errorf("seed venue %s: %w", v.Name, err)
		}
	}

	for _, e := range events {
		if err := repos.EventRepo.Create(ctx, e); err != nil {
			if isAlreadyExists(err) {
				continue
			}
			return fmt.Errorf("seed event %s: %w", e.Title, err)
		}

		seats := generateSeats(e.ID)
		if err := repos.SeatRepo.CreateBatch(ctx, seats); err != nil {
			if isAlreadyExists(err) {
				continue
			}
			return fmt.Errorf("seed seats for event %s: %w", e.Title, err)
		}

		var minPrice, maxPrice int64
		for _, s := range seats {
			if s.Status == entity.SeatStatusAvailable {
				if minPrice == 0 || s.PriceCents < minPrice {
					minPrice = s.PriceCents
				}
				if s.PriceCents > maxPrice {
					maxPrice = s.PriceCents
				}
			}
		}
		e.MinPriceCents = minPrice
		e.MaxPriceCents = maxPrice
	}

	return nil
}

// resetDemoEvents wipes existing demo data tied to the given event IDs.
// Order matters: tables must be cleaned in dependency order.
func resetDemoEvents(ctx context.Context, pool *pgxpool.Pool, eventIDs []uuid.UUID) error {
	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	stmts := []string{
		// 1. Detach orders that point at resale listings of seed tickets.
		`UPDATE orders SET resale_listing_id = NULL
		 WHERE resale_listing_id IN (
			SELECT id FROM ticket_resale_listings
			WHERE ticket_id IN (SELECT id FROM tickets WHERE event_id = ANY($1))
		 )`,
		// 2. Drop resale listings (cascades to resale_listing_holds).
		`DELETE FROM ticket_resale_listings
		 WHERE ticket_id IN (SELECT id FROM tickets WHERE event_id = ANY($1))`,
		// 3. Drop tickets.
		`DELETE FROM tickets WHERE event_id = ANY($1)`,
		// 4. Detach order ↔ reservation links for seed seats.
		`DELETE FROM order_reservations
		 WHERE reservation_id IN (
			SELECT id FROM reservations
			WHERE seat_id IN (SELECT id FROM seats WHERE event_id = ANY($1))
		 )`,
		// 5. Drop reservations.
		`DELETE FROM reservations
		 WHERE seat_id IN (SELECT id FROM seats WHERE event_id = ANY($1))`,
		// 6. Drop sections (cascades to nothing else relevant).
		`DELETE FROM sections WHERE event_id = ANY($1)`,
		// 7. Drop seats.
		`DELETE FROM seats WHERE event_id = ANY($1)`,
		// 8. Drop the events themselves.
		`DELETE FROM events WHERE id = ANY($1)`,
	}

	for _, q := range stmts {
		if _, err := tx.Exec(ctx, q, eventIDs); err != nil {
			return fmt.Errorf("reset stmt failed: %w", err)
		}
	}

	return tx.Commit(ctx)
}

func createVenues(organizationID uuid.UUID) []*entity.Venue {
	return []*entity.Venue{
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000001"), OrganizationID: organizationID, Name: "Estádio Jorge Ismael de Biasi", City: "Novo Horizonte", State: "SP", Capacity: 18000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000002"), OrganizationID: organizationID, Name: "Estádio Frasqueirão", City: "Natal", State: "RN", Capacity: 18000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000003"), OrganizationID: organizationID, Name: "Estádio Augusto Bauer", City: "Brusque", State: "SC", Capacity: 5500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000004"), OrganizationID: organizationID, Name: "Ginásio Lineu de Moura", City: "São José dos Campos", State: "SP", Capacity: 4000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000005"), OrganizationID: organizationID, Name: "Ginásio Bonifácio de Carvalho", City: "Guarulhos", State: "SP", Capacity: 3500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000006"), OrganizationID: organizationID, Name: "Arena Jaraguá", City: "Jaraguá do Sul", State: "SC", Capacity: 4500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000007"), OrganizationID: organizationID, Name: "Jurerê Sports Center", City: "Florianópolis", State: "SC", Capacity: 2500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000008"), OrganizationID: organizationID, Name: "Parque Aquático Maria Lenk", City: "Rio de Janeiro", State: "RJ", Capacity: 6500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
	}
}

func createEvents(venues []*entity.Venue) []*entity.Event {
	loc, err := time.LoadLocation("America/Sao_Paulo")
	if err != nil {
		loc = time.UTC
	}

	demoChips := func(extra ...string) []string {
		out := make([]string, 0, 1+len(extra))
		out = append(out, "DEMO")
		out = append(out, extra...)
		return out
	}

	return []*entity.Event{
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000001"), Title: "Novorizontino vs Avaí",
			Sport: "futebol", League: "Série B",
			VenueID: venues[0].ID, Venue: venues[0],
			StartsAt:          time.Date(2026, 5, 9, 16, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Novorizontino", AwayTeam: "Avaí",
			ImageURL:  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80",
			VibeChips: demoChips("Beta gratuito"),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000002"), Title: "ABC vs Remo",
			Sport: "futebol", League: "Série C",
			VenueID: venues[1].ID, Venue: venues[1],
			StartsAt:          time.Date(2026, 5, 16, 19, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "ABC", AwayTeam: "Remo",
			ImageURL:  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80",
			VibeChips: demoChips(),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000003"), Title: "Brusque vs Inter de Limeira",
			Sport: "futebol", League: "Série D",
			VenueID: venues[2].ID, Venue: venues[2],
			StartsAt:          time.Date(2026, 5, 23, 15, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Brusque", AwayTeam: "Inter de Limeira",
			ImageURL:  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80",
			VibeChips: demoChips(),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000004"), Title: "São José vs Mogi Basquete",
			Sport: "basquete", League: "LBB",
			VenueID: venues[3].ID, Venue: venues[3],
			StartsAt:          time.Date(2026, 5, 11, 20, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "São José Basquete", AwayTeam: "Mogi Basquete",
			ImageURL:  "https://images.unsplash.com/photo-1546519638405-a9d1b2e7c6b7?w=800&q=80",
			VibeChips: demoChips(),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000005"), Title: "Vedacit Guarulhos vs Brasília Vôlei",
			Sport: "volei", League: "Superliga B",
			VenueID: venues[4].ID, Venue: venues[4],
			StartsAt:          time.Date(2026, 5, 14, 19, 30, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Vedacit Guarulhos", AwayTeam: "Brasília Vôlei",
			ImageURL:  "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80",
			VibeChips: demoChips(),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000006"), Title: "Jaraguá vs Pato Futsal",
			Sport: "futsal", League: "Liga Nacional de Futsal",
			VenueID: venues[5].ID, Venue: venues[5],
			StartsAt:          time.Date(2026, 5, 18, 20, 30, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Jaraguá Futsal", AwayTeam: "Pato Futsal",
			ImageURL:  "https://images.unsplash.com/photo-1551958219-acbc608c6377?w=800&q=80",
			VibeChips: demoChips(),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000007"), Title: "ATP Challenger Florianópolis — Final",
			Sport: "tenis", League: "ATP Challenger Brasil",
			VenueID: venues[6].ID, Venue: venues[6],
			StartsAt:          time.Date(2026, 5, 24, 14, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Thiago Monteiro", AwayTeam: "Felipe Meligeni",
			ImageURL:  "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80",
			VibeChips: demoChips("Final"),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
		{
			ID: uuid.MustParse("10000000-0000-0000-0000-000000000008"), Title: "Troféu Brasil de Natação — Finais",
			Sport: "natacao", League: "Troféu Brasil de Natação",
			VenueID: venues[7].ID, Venue: venues[7],
			StartsAt:          time.Date(2026, 5, 30, 18, 0, 0, 0, loc),
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          "Seleção Brasileira", AwayTeam: "Convidados",
			ImageURL:  "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80",
			VibeChips: demoChips("Finais"),
			CreatedAt: time.Now(), UpdatedAt: time.Now(),
		},
	}
}

type sectionDef struct {
	name string
	rows int
	cols int
}

// generateSeats creates a seat map with all seats AVAILABLE and price 0.
// This matches the demo profile we ship to production beta: any visitor can
// reserve and "buy" a ticket end-to-end at no cost.
func generateSeats(eventID uuid.UUID) []*entity.Seat {
	sections := []sectionDef{
		{name: "Norte", rows: 4, cols: 10},
		{name: "Sul", rows: 4, cols: 10},
		{name: "Leste", rows: 3, cols: 10},
		{name: "Oeste", rows: 3, cols: 10},
	}

	var seats []*entity.Seat
	for _, section := range sections {
		for r := 0; r < section.rows; r++ {
			for c := 0; c < section.cols; c++ {
				seats = append(seats, &entity.Seat{
					ID:         uuid.New(),
					EventID:    eventID,
					Section:    section.name,
					Row:        string(rune('A' + r)),
					Number:     fmt.Sprintf("%d", c+1),
					PriceCents: 0,
					Status:     entity.SeatStatusAvailable,
					Col:        c,
					RowIndex:   r,
					CreatedAt:  time.Now(),
					UpdatedAt:  time.Now(),
				})
			}
		}
	}

	return seats
}
