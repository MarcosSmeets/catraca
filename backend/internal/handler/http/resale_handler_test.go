package http

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	resaleuc "github.com/marcos-smeets/catraca/backend/internal/usecase/resale"
)

type marketplaceRepoFake struct {
	rows   []repository.ResaleListingMarketplaceRow
	filter repository.ResaleMarketplaceFilter
}

func (f *marketplaceRepoFake) Insert(context.Context, repository.ResaleListing) error { return nil }
func (f *marketplaceRepoFake) GetByID(context.Context, uuid.UUID) (*repository.ResaleListing, error) {
	return nil, repository.ErrNotFound
}
func (f *marketplaceRepoFake) IsActiveAndEligible(context.Context, uuid.UUID) (bool, error) {
	return true, nil
}
func (f *marketplaceRepoFake) GetActiveByTicketID(context.Context, uuid.UUID) (*repository.ResaleListing, error) {
	return nil, repository.ErrNotFound
}
func (f *marketplaceRepoFake) ListActiveByEventID(context.Context, uuid.UUID) ([]repository.ResaleListingEventRow, error) {
	return nil, nil
}
func (f *marketplaceRepoFake) ListActiveMarketplace(context.Context) ([]repository.ResaleListingMarketplaceRow, error) {
	return f.rows, nil
}
func (f *marketplaceRepoFake) ListActiveMarketplacePaginated(_ context.Context, x repository.ResaleMarketplaceFilter) ([]repository.ResaleListingMarketplaceRow, int64, error) {
	f.filter = x
	return f.rows, int64(len(f.rows)), nil
}
func (f *marketplaceRepoFake) ListBySellerUserID(context.Context, uuid.UUID) ([]repository.ResaleListing, error) {
	return nil, nil
}
func (f *marketplaceRepoFake) Cancel(context.Context, uuid.UUID, uuid.UUID) error { return nil }
func (f *marketplaceRepoFake) MarkSold(context.Context, uuid.UUID) error          { return nil }
func (f *marketplaceRepoFake) FulfillPaidOrder(context.Context, uuid.UUID, uuid.UUID, uuid.UUID) error {
	return nil
}
func (f *marketplaceRepoFake) HasPendingOrderForListing(context.Context, uuid.UUID) (bool, error) {
	return false, nil
}

func newMarketplaceHandler(f *marketplaceRepoFake) *ResaleHandler {
	return NewResaleHandler(ResaleHandlerDeps{ListGlobal: resaleuc.NewListGlobalResaleListingsUseCase(f)})
}
func TestMarketplacePageValidatesFilters(t *testing.T) {
	for _, path := range []string{"/resale-listings/page?page=0", "/resale-listings/page?pageSize=x", "/resale-listings/page?minPriceCents=2&maxPriceCents=1", "/resale-listings/page?startsFrom=2026-02-02T00:00:00Z&startsTo=2026-02-01T00:00:00Z", "/resale-listings/page?sort=bad", "/resale-listings/page?sport=Automobilismo!"} {
		w := httptest.NewRecorder()
		newMarketplaceHandler(&marketplaceRepoFake{}).ListGlobalResaleListingsPage(w, httptest.NewRequest(http.MethodGet, path, nil))
		if w.Code != http.StatusBadRequest {
			t.Fatalf("%s: status=%d body=%s", path, w.Code, w.Body.String())
		}
	}
}
func TestMarketplacePageSupportsPageSizeAndEnvelope(t *testing.T) {
	f := &marketplaceRepoFake{rows: []repository.ResaleListingMarketplaceRow{{ID: uuid.New(), TicketID: uuid.New(), EventID: uuid.New(), EventStartsAt: time.Now().Add(time.Hour), Status: "active"}}}
	w := httptest.NewRecorder()
	newMarketplaceHandler(f).ListGlobalResaleListingsPage(w, httptest.NewRequest(http.MethodGet, "/resale-listings/page?page=2&pageSize=12&sort=price_desc&sport=AUTOMOBILISMO", nil))
	if w.Code != 200 {
		t.Fatalf("status=%d body=%s", w.Code, w.Body.String())
	}
	var body struct {
		Items          []json.RawMessage `json:"items"`
		Total          int64             `json:"total"`
		Page, PageSize int
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if len(body.Items) != 1 || body.Total != 1 || body.Page != 2 || body.PageSize != 12 || f.filter.Offset != 12 || f.filter.Sort != "price_desc" || f.filter.Sport != "automobilismo" {
		t.Fatalf("body=%+v filter=%+v", body, f.filter)
	}
}
func TestMarketplaceLegacyEndpointRemainsArray(t *testing.T) {
	f := &marketplaceRepoFake{rows: []repository.ResaleListingMarketplaceRow{{ID: uuid.New(), TicketID: uuid.New(), EventID: uuid.New(), EventStartsAt: time.Now().Add(time.Hour), Status: "active"}}}
	w := httptest.NewRecorder()
	newMarketplaceHandler(f).ListGlobalResaleListings(w, httptest.NewRequest(http.MethodGet, "/resale-listings", nil))
	var body []json.RawMessage
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &body) != nil || len(body) != 1 {
		t.Fatalf("status=%d body=%s", w.Code, w.Body.String())
	}
}
