package postgres_test

import (
	"context"
	"errors"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pginfra "github.com/marcos-smeets/catraca/backend/internal/infra/postgres"
)

func TestResaleMarketplacePaginationAndFilters(t *testing.T) {
	ctx := context.Background()
	pool := newTestDB(t)
	org := createTestOrg(t, ctx, pool)
	venue := createTestVenue(t, ctx, pool, org.ID)
	eventID, seatID, userID, orderID, ticketID, listingID := uuid.New(), uuid.New(), uuid.New(), uuid.New(), uuid.New(), uuid.New()
	startsAt := time.Now().Add(48 * time.Hour).UTC().Truncate(time.Second)
	statements := []struct {
		sql  string
		args []any
	}{
		{`INSERT INTO events (id,title,sport,league,venue_id,starts_at,status,service_fee_percent,home_team,away_team) VALUES ($1,'GP Teste','automobilismo','Fórmula 1',$2,$3,'ON_SALE',8,'Piloto Alfa','Piloto Beta')`, []any{eventID, venue.ID, startsAt}},
		{`INSERT INTO seats (id,event_id,section,row,number,price_cents,status,col,row_index) VALUES ($1,$2,'Arquibancada','A','7',10000,'SOLD',0,0)`, []any{seatID, eventID}},
		{`INSERT INTO users (id,name,email,password_hash,cpf_hash) VALUES ($1,'Seller','seller-market@example.test','hash','cpf-market')`, []any{userID}},
		{`INSERT INTO orders (id,user_id,total_cents,status,kind) VALUES ($1,$2,10800,'PAID','primary')`, []any{orderID, userID}},
		{`INSERT INTO tickets (id,order_id,event_id,seat_id,qr_code,status,holder_user_id) VALUES ($1,$2,$3,$4,'qr-market','VALID',$5)`, []any{ticketID, orderID, eventID, seatID, userID}},
		{`INSERT INTO ticket_resale_listings (id,ticket_id,seller_user_id,price_cents,status) VALUES ($1,$2,$3,12000,'active')`, []any{listingID, ticketID, userID}},
	}
	for _, statement := range statements {
		if _, err := pool.Exec(ctx, statement.sql, statement.args...); err != nil {
			t.Fatal(err)
		}
	}

	repo := pginfra.NewResaleListingRepository(pool)
	min, max := int64(11000), int64(13000)
	rows, total, err := repo.ListActiveMarketplacePaginated(ctx, repository.ResaleMarketplaceFilter{Query: "Alfa", OrganizationSlug: org.Slug, Sport: "automobilismo", Section: "Arquibancada", MinPriceCents: &min, MaxPriceCents: &max, StartsFrom: func() *time.Time { x := startsAt.Add(-time.Hour); return &x }(), StartsTo: func() *time.Time { x := startsAt.Add(time.Hour); return &x }(), Sort: "price_desc", Limit: 10})
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || len(rows) != 1 || rows[0].ID != listingID {
		t.Fatalf("total=%d rows=%#v", total, rows)
	}
	legacy, err := repo.ListActiveMarketplace(ctx)
	if err != nil || len(legacy) != 1 || legacy[0].ID != listingID {
		t.Fatalf("legacy=%#v err=%v", legacy, err)
	}
	if _, err := pool.Exec(ctx, `UPDATE tickets SET status='USED' WHERE id=$1`, ticketID); err != nil {
		t.Fatal(err)
	}
	rows, total, err = repo.ListActiveMarketplacePaginated(ctx, repository.ResaleMarketplaceFilter{Limit: 10})
	if err != nil || total != 0 || len(rows) != 0 {
		t.Fatalf("invalid ticket must be excluded: total=%d rows=%#v err=%v", total, rows, err)
	}
	legacy, err = repo.ListActiveMarketplace(ctx)
	if err != nil || len(legacy) != 0 {
		t.Fatalf("legacy must exclude invalid ticket: legacy=%#v err=%v", legacy, err)
	}
	if eligible, err := repo.IsActiveAndEligible(ctx, listingID); err != nil || eligible {
		t.Fatalf("used ticket eligibility=%v err=%v", eligible, err)
	}
	if _, err := pool.Exec(ctx, `UPDATE tickets SET status='VALID' WHERE id=$1`, ticketID); err != nil {
		t.Fatal(err)
	}
	if err := repo.Insert(ctx, repository.ResaleListing{ID: uuid.New(), TicketID: ticketID, SellerUserID: userID, PriceCents: 11000, Status: "active"}); err != repository.ErrConflict {
		t.Fatalf("duplicate active listing: got %v want conflict", err)
	}
	tooHigh := int64(12001)
	rows, total, err = repo.ListActiveMarketplacePaginated(ctx, repository.ResaleMarketplaceFilter{MinPriceCents: &tooHigh, Limit: 10})
	if err != nil || total != 0 || len(rows) != 0 {
		t.Fatalf("filtered total=%d rows=%#v err=%v", total, rows, err)
	}
	rows, total, err = repo.ListActiveMarketplacePaginated(ctx, repository.ResaleMarketplaceFilter{Sport: "futebol", Limit: 10})
	if err != nil || total != 0 || len(rows) != 0 {
		t.Fatalf("sport filtered total=%d rows=%#v err=%v", total, rows, err)
	}
}

func TestResaleFulfillmentIsAtomicIdempotentAndRejectsCompetingOrder(t *testing.T) {
	ctx := context.Background()
	pool := newTestDB(t)
	org := createTestOrg(t, ctx, pool)
	venue := createTestVenue(t, ctx, pool, org.ID)
	eventID, seatID, sellerID, buyerID := uuid.New(), uuid.New(), uuid.New(), uuid.New()
	primaryOrderID, ticketID, listingID, resaleOrderID := uuid.New(), uuid.New(), uuid.New(), uuid.New()
	statements := []struct {
		sql  string
		args []any
	}{
		{`INSERT INTO events (id,title,sport,league,venue_id,starts_at,status,service_fee_percent,home_team,away_team) VALUES ($1,'Final','futebol','Teste',$2,$3,'ON_SALE',8,'A','B')`, []any{eventID, venue.ID, time.Now().Add(24 * time.Hour)}},
		{`INSERT INTO seats (id,event_id,section,row,number,price_cents,status,col,row_index) VALUES ($1,$2,'A','1','1',10000,'SOLD',0,0)`, []any{seatID, eventID}},
		{`INSERT INTO users (id,name,email,password_hash,cpf_hash) VALUES ($1,'Seller','seller-atomic@example.test','hash','cpf-seller-atomic'),($2,'Buyer','buyer-atomic@example.test','hash','cpf-buyer-atomic')`, []any{sellerID, buyerID}},
		{`INSERT INTO orders (id,user_id,total_cents,status,kind) VALUES ($1,$2,10800,'PAID','primary')`, []any{primaryOrderID, sellerID}},
		{`INSERT INTO tickets (id,order_id,event_id,seat_id,qr_code,status,holder_user_id) VALUES ($1,$2,$3,$4,'qr-atomic','VALID',$5)`, []any{ticketID, primaryOrderID, eventID, seatID, sellerID}},
		{`INSERT INTO ticket_resale_listings (id,ticket_id,seller_user_id,price_cents,status) VALUES ($1,$2,$3,12000,'active')`, []any{listingID, ticketID, sellerID}},
		{`INSERT INTO orders (id,user_id,total_cents,status,kind,resale_listing_id,seller_payout_cents) VALUES ($1,$2,12000,'PENDING','resale',$3,11400)`, []any{resaleOrderID, buyerID, listingID}},
	}
	for _, statement := range statements {
		if _, err := pool.Exec(ctx, statement.sql, statement.args...); err != nil {
			t.Fatal(err)
		}
	}

	repo := pginfra.NewResaleListingRepository(pool)
	if _, err := pool.Exec(ctx, `UPDATE tickets SET status='USED' WHERE id=$1`, ticketID); err != nil {
		t.Fatal(err)
	}
	if err := repo.FulfillPaidOrder(ctx, resaleOrderID, listingID, buyerID); !errors.Is(err, repository.ErrConflict) {
		t.Fatalf("stale ticket fulfillment error=%v", err)
	}
	if _, err := pool.Exec(ctx, `UPDATE tickets SET status='VALID' WHERE id=$1`, ticketID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `UPDATE events SET starts_at=$2 WHERE id=$1`, eventID, time.Now().Add(-time.Minute)); err != nil {
		t.Fatal(err)
	}
	if err := repo.FulfillPaidOrder(ctx, resaleOrderID, listingID, buyerID); !errors.Is(err, repository.ErrConflict) {
		t.Fatalf("started event fulfillment error=%v", err)
	}
	if _, err := pool.Exec(ctx, `UPDATE events SET starts_at=$2 WHERE id=$1`, eventID, time.Now().Add(24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	var preflightListingStatus, preflightOrderStatus string
	var preflightHolderID uuid.UUID
	if err := pool.QueryRow(ctx, `SELECT l.status,t.holder_user_id,o.status FROM ticket_resale_listings l JOIN tickets t ON t.id=l.ticket_id JOIN orders o ON o.id=$2 WHERE l.id=$1`, listingID, resaleOrderID).Scan(&preflightListingStatus, &preflightHolderID, &preflightOrderStatus); err != nil {
		t.Fatal(err)
	}
	if preflightListingStatus != "active" || preflightHolderID != sellerID || preflightOrderStatus != "PENDING" {
		t.Fatalf("stale attempts changed state: listing=%s holder=%s order=%s", preflightListingStatus, preflightHolderID, preflightOrderStatus)
	}
	start := make(chan struct{})
	errs := make(chan error, 2)
	var wg sync.WaitGroup
	for range 2 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
			errs <- repo.FulfillPaidOrder(ctx, resaleOrderID, listingID, buyerID)
		}()
	}
	close(start)
	wg.Wait()
	close(errs)
	for err := range errs {
		if err != nil {
			t.Fatalf("duplicate fulfillment failed: %v", err)
		}
	}
	var listingStatus, orderStatus, rotatedQRCode string
	var holderID uuid.UUID
	if err := pool.QueryRow(ctx, `SELECT l.status,t.holder_user_id,o.status,t.qr_code FROM ticket_resale_listings l JOIN tickets t ON t.id=l.ticket_id JOIN orders o ON o.id=$2 WHERE l.id=$1`, listingID, resaleOrderID).Scan(&listingStatus, &holderID, &orderStatus, &rotatedQRCode); err != nil {
		t.Fatal(err)
	}
	if listingStatus != "sold" || holderID != buyerID || orderStatus != "PAID" {
		t.Fatalf("listing=%s holder=%s order=%s", listingStatus, holderID, orderStatus)
	}
	if rotatedQRCode == "qr-atomic" || !strings.HasPrefix(rotatedQRCode, "CATRACA-TK-") {
		t.Fatalf("resale did not rotate the ticket QR: %q", rotatedQRCode)
	}
	if _, err := pool.Exec(ctx, `UPDATE events SET starts_at=$2 WHERE id=$1`, eventID, time.Now().Add(-time.Minute)); err != nil {
		t.Fatal(err)
	}
	if err := repo.FulfillPaidOrder(ctx, resaleOrderID, listingID, buyerID); err != nil {
		t.Fatalf("completed replay after event start failed: %v", err)
	}
	var replayQRCode string
	if err := pool.QueryRow(ctx, `SELECT qr_code FROM tickets WHERE id=$1`, ticketID).Scan(&replayQRCode); err != nil || replayQRCode != rotatedQRCode {
		t.Fatalf("idempotent replay rotated QR again: before=%q after=%q err=%v", rotatedQRCode, replayQRCode, err)
	}

	competitorID, competingOrderID := uuid.New(), uuid.New()
	if _, err := pool.Exec(ctx, `INSERT INTO users (id,name,email,password_hash,cpf_hash) VALUES ($1,'Other','other-atomic@example.test','hash','cpf-other-atomic')`, competitorID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO orders (id,user_id,total_cents,status,kind,resale_listing_id,seller_payout_cents) VALUES ($1,$2,12000,'PENDING','resale',$3,11400)`, competingOrderID, competitorID, listingID); err != nil {
		t.Fatal(err)
	}
	if err := repo.FulfillPaidOrder(ctx, competingOrderID, listingID, competitorID); !errors.Is(err, repository.ErrConflict) {
		t.Fatalf("competing fulfillment error=%v", err)
	}
	if _, err := pool.Exec(ctx, `UPDATE orders SET status='FAILED' WHERE id=$1`, competingOrderID); err != nil {
		t.Fatal(err)
	}
	sameBuyerOrderID := uuid.New()
	if _, err := pool.Exec(ctx, `INSERT INTO orders (id,user_id,total_cents,status,kind,resale_listing_id,seller_payout_cents) VALUES ($1,$2,12000,'PENDING','resale',$3,11400)`, sameBuyerOrderID, buyerID, listingID); err != nil {
		t.Fatal(err)
	}
	if err := repo.FulfillPaidOrder(ctx, sameBuyerOrderID, listingID, buyerID); !errors.Is(err, repository.ErrConflict) {
		t.Fatalf("same-buyer competing fulfillment error=%v", err)
	}
	if err := pool.QueryRow(ctx, `SELECT holder_user_id FROM tickets WHERE id=$1`, ticketID).Scan(&holderID); err != nil || holderID != buyerID {
		t.Fatalf("holder changed after competing fulfillment: holder=%s err=%v", holderID, err)
	}
}
