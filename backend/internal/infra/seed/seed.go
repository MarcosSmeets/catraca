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
		if err := repos.EventRepo.Create(ctx, e); err != nil && !isAlreadyExists(err) {
			return fmt.Errorf("seed event %s: %w", e.Title, err)
		}
		// Fall through whether the event was just created or already existed:
		// older deploys may have inserted the event row but failed to insert
		// its seats (e.g. a now-relaxed CHECK), and we want to backfill them.

		// Skip seat generation if seats already exist for this event.
		hasSeats, err := eventHasSeats(ctx, pool, e.ID)
		if err != nil {
			return fmt.Errorf("seed: check seats for event %s: %w", e.Title, err)
		}
		if hasSeats {
			continue
		}

		seats := generateSeats(e.ID)
		if e.IsGeneralAdmission() {
			seats = generateRaceEntries(e.ID, raceDistancesFor(e.League))
		}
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

// eventHasSeats reports whether any seats exist for the given event ID.
func eventHasSeats(ctx context.Context, pool *pgxpool.Pool, eventID uuid.UUID) (bool, error) {
	var n int
	if err := pool.QueryRow(ctx, `SELECT COUNT(*) FROM seats WHERE event_id = $1`, eventID).Scan(&n); err != nil {
		return false, err
	}
	return n > 0, nil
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
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000006"), OrganizationID: organizationID, Name: "Ginásio do Maracanãzinho", City: "Rio de Janeiro", State: "RJ", Capacity: 11800, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000007"), OrganizationID: organizationID, Name: "Jurerê Sports Center", City: "Florianópolis", State: "SC", Capacity: 2500, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		// Road races start at a landmark, not a stadium: the "venue" is the
		// start line, and capacity is the field limit the organizer sells to.
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000008"), OrganizationID: organizationID, Name: "Parque Ibirapuera — Portão 3 (Largada)", City: "São Paulo", State: "SP", Capacity: 8000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000009"), OrganizationID: organizationID, Name: "Aterro do Flamengo — Largada", City: "Rio de Janeiro", State: "RJ", Capacity: 6000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
		{ID: uuid.MustParse("00000000-0000-0000-0000-00000000000a"), OrganizationID: organizationID, Name: "Beira-Mar Norte — Largada", City: "Florianópolis", State: "SC", Capacity: 4000, CreatedAt: time.Now(), UpdatedAt: time.Now()},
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

	const (
		footballImg   = "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80"
		basketballImg = "https://images.unsplash.com/photo-1546519638405-a9d1b2e7c6b7?w=800&q=80"
		volleyballImg = "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80"
		tennisImg     = "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800&q=80"
		runningImg    = "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80"
	)

	mk := func(idSuffix, title, sport, league, home, away, image string, venue *entity.Venue, t time.Time, chips ...string) *entity.Event {
		return &entity.Event{
			ID:                uuid.MustParse("10000000-0000-0000-0000-0000000000" + idSuffix),
			Title:             title,
			Sport:             entity.SportType(sport),
			League:            league,
			VenueID:           venue.ID,
			Venue:             venue,
			StartsAt:          t,
			Status:            entity.EventStatusOnSale,
			ServiceFeePercent: 0,
			HomeTeam:          home,
			AwayTeam:          away,
			ImageURL:          image,
			VibeChips:         demoChips(chips...),
			CreatedAt:         time.Now(),
			UpdatedAt:         time.Now(),
		}
	}

	// mkRace builds a road race: no opponent, and entries sold by distance and
	// lot rather than by picking a seat on a map.
	mkRace := func(idSuffix, title, league string, venue *entity.Venue, t time.Time, chips ...string) *entity.Event {
		return &entity.Event{
			ID:                uuid.MustParse("10000000-0000-0000-0000-0000000000" + idSuffix),
			Title:             title,
			Sport:             entity.SportType("corrida-de-rua"),
			League:            league,
			VenueID:           venue.ID,
			Venue:             venue,
			StartsAt:          t,
			Status:            entity.EventStatusOnSale,
			Format:            entity.EventFormatSingle,
			SeatingMode:       entity.SeatingModeGeneral,
			ServiceFeePercent: 0,
			ImageURL:          runningImg,
			VibeChips:         demoChips(chips...),
			CreatedAt:         time.Now(),
			UpdatedAt:         time.Now(),
		}
	}

	// venues[0]=Novo Horizonte, [1]=Frasqueirão, [2]=Augusto Bauer (futebol)
	// venues[3]=Lineu de Moura, [5]=Maracanãzinho (basquete)
	// venues[4]=Bonifácio de Carvalho (vôlei)
	// venues[6]=Jurerê Sports Center (tênis)
	return []*entity.Event{
		// Futebol — Série B/C/D (sem Série A)
		mk("01", "Novorizontino vs Avaí", "futebol", "Série B", "Novorizontino", "Avaí", footballImg, venues[0], time.Date(2026, 5, 2, 16, 0, 0, 0, loc), "Beta gratuito"),
		mk("02", "ABC vs Remo", "futebol", "Série C", "ABC", "Remo", footballImg, venues[1], time.Date(2026, 5, 9, 19, 0, 0, 0, loc)),
		mk("03", "Brusque vs Inter de Limeira", "futebol", "Série D", "Brusque", "Inter de Limeira", footballImg, venues[2], time.Date(2026, 5, 16, 15, 0, 0, 0, loc)),
		mk("04", "Ponte Preta vs Sport", "futebol", "Série B", "Ponte Preta", "Sport", footballImg, venues[0], time.Date(2026, 5, 23, 16, 0, 0, 0, loc)),

		// Basquete — LBB / NBB
		mk("05", "São José vs Mogi Basquete", "basquete", "LBB", "São José Basquete", "Mogi Basquete", basketballImg, venues[3], time.Date(2026, 5, 4, 20, 0, 0, 0, loc)),
		mk("06", "Flamengo vs Franca", "basquete", "NBB", "Flamengo Basquete", "Sesi Franca", basketballImg, venues[5], time.Date(2026, 5, 11, 20, 30, 0, 0, loc), "Beta gratuito"),
		mk("07", "Pinheiros vs Minas Tênis Clube", "basquete", "NBB", "Pinheiros", "Minas Tênis Clube", basketballImg, venues[3], time.Date(2026, 5, 18, 19, 30, 0, 0, loc)),
		mk("08", "Bauru Basket vs Paulistano", "basquete", "NBB", "Bauru Basket", "Paulistano", basketballImg, venues[5], time.Date(2026, 5, 25, 20, 0, 0, 0, loc)),

		// Vôlei — Superliga B
		mk("09", "Vedacit Guarulhos vs Brasília Vôlei", "volei", "Superliga B", "Vedacit Guarulhos", "Brasília Vôlei", volleyballImg, venues[4], time.Date(2026, 5, 5, 19, 30, 0, 0, loc)),
		mk("10", "Apan Blumenau vs São José Vôlei", "volei", "Superliga B", "Apan Blumenau", "São José Vôlei", volleyballImg, venues[4], time.Date(2026, 5, 12, 19, 30, 0, 0, loc)),
		mk("11", "Vôlei Maringá vs Vedacit Guarulhos", "volei", "Superliga B", "Vôlei Maringá", "Vedacit Guarulhos", volleyballImg, venues[4], time.Date(2026, 5, 19, 19, 30, 0, 0, loc)),
		mk("12", "São Caetano vs Brasília Vôlei", "volei", "Superliga B", "São Caetano", "Brasília Vôlei", volleyballImg, venues[4], time.Date(2026, 5, 26, 19, 30, 0, 0, loc)),

		// Tênis — ATP Challenger Brasil
		mk("13", "ATP Challenger Floripa — Quartas", "tenis", "ATP Challenger Brasil", "Thiago Monteiro", "Felipe Meligeni", tennisImg, venues[6], time.Date(2026, 5, 8, 14, 0, 0, 0, loc), "Quartas"),
		mk("14", "ATP Challenger Floripa — Semifinal", "tenis", "ATP Challenger Brasil", "Thiago Monteiro", "João Fonseca", tennisImg, venues[6], time.Date(2026, 5, 15, 14, 0, 0, 0, loc), "Semifinal"),
		mk("15", "ATP Challenger Floripa — Disputa 3º lugar", "tenis", "ATP Challenger Brasil", "Felipe Meligeni", "Gustavo Heide", tennisImg, venues[6], time.Date(2026, 5, 22, 14, 0, 0, 0, loc), "3º lugar"),
		mk("16", "ATP Challenger Floripa — Final", "tenis", "ATP Challenger Brasil", "Thiago Monteiro", "João Fonseca", tennisImg, venues[6], time.Date(2026, 5, 29, 14, 0, 0, 0, loc), "Final"),

		// Corrida de rua — venues[7]=Ibirapuera, [8]=Aterro do Flamengo, [9]=Beira-Mar
		mkRace("17", "Circuito das Estações — Etapa Outono", "Circuito das Estações", venues[7], time.Date(2026, 5, 3, 7, 0, 0, 0, loc), "5K · 10K · 21K"),
		mkRace("18", "Meia Maratona do Rio de Janeiro", "Meia Maratona", venues[8], time.Date(2026, 5, 10, 6, 30, 0, 0, loc), "21K", "Beta gratuito"),
		mkRace("19", "Night Run Floripa — Etapa Beira-Mar", "Corrida Noturna", venues[9], time.Date(2026, 5, 17, 19, 0, 0, 0, loc), "5K · 10K"),
		mkRace("20", "Maratona de São Paulo", "Maratona", venues[7], time.Date(2026, 5, 31, 6, 0, 0, 0, loc), "42K · 21K · 10K"),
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

// raceDistance is one entry category an organizer sells: a distance and the
// base price of its first lot. Later lots step up from that base.
type raceDistance struct {
	label     string
	baseCents int64
	slots     int
}

// raceDistancesFor picks the distances a race sells from its league. A marathon
// that only offered 5 KM would read as a mistake on the event page.
func raceDistancesFor(league string) []raceDistance {
	switch league {
	case "Maratona":
		return []raceDistance{
			{label: "42 KM", baseCents: 0, slots: 40},
			{label: "21 KM", baseCents: 14900, slots: 60},
			{label: "10 KM", baseCents: 9900, slots: 60},
		}
	case "Meia Maratona":
		return []raceDistance{
			{label: "21 KM", baseCents: 0, slots: 60},
			{label: "10 KM", baseCents: 9900, slots: 60},
		}
	case "Corrida Noturna":
		return []raceDistance{
			{label: "10 KM", baseCents: 0, slots: 60},
			{label: "5 KM", baseCents: 6900, slots: 60},
		}
	default:
		return []raceDistance{
			{label: "21 KM", baseCents: 0, slots: 40},
			{label: "10 KM", baseCents: 9900, slots: 60},
			{label: "5 KM", baseCents: 6900, slots: 60},
		}
	}
}

// raceLots is the price ladder every distance runs through. Lot 1 is priced at
// the distance's base, later lots step up — the pattern a road-race organizer
// actually sells on.
var raceLots = []struct {
	label     string
	surcharge int64
}{
	{label: "Lote 1", surcharge: 0},
	{label: "Lote 2", surcharge: 2000},
	{label: "Lote 3", surcharge: 4000},
}

// generateRaceEntries lays a road race out on the same seats table the arena
// map uses: one row per available entry. Section carries the distance and Row
// carries the lot, so "10 KM · Lote 2" is what the buyer picks — there is no
// seat to choose. Col/RowIndex stay 0: nothing here is drawn on a map.
//
// The first distance of every race is priced at zero on purpose. It keeps the
// demo profile's end-to-end purchase working without a payment gateway, and it
// mirrors the courtesy entries organizers really do hand out.
func generateRaceEntries(eventID uuid.UUID, distances []raceDistance) []*entity.Seat {
	var seats []*entity.Seat
	for _, d := range distances {
		perLot := d.slots / len(raceLots)
		if perLot < 1 {
			perLot = 1
		}
		for _, lot := range raceLots {
			price := d.baseCents
			if price > 0 {
				price += lot.surcharge
			}
			for n := 1; n <= perLot; n++ {
				seats = append(seats, &entity.Seat{
					ID:         uuid.New(),
					EventID:    eventID,
					Section:    d.label,
					Row:        lot.label,
					Number:     fmt.Sprintf("%d", n),
					PriceCents: price,
					Status:     entity.SeatStatusAvailable,
					CreatedAt:  time.Now(),
					UpdatedAt:  time.Now(),
				})
			}
		}
	}
	return seats
}
