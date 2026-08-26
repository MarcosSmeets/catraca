package ticket_test

import (
	"context"
	"testing"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/usecase/ticket"
	"github.com/marcos-smeets/catraca/backend/test/factory"
	"github.com/marcos-smeets/catraca/backend/test/mock"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func newScanFixture(t *testing.T) (*ticket.ScanTicketUseCase, *mock.TicketRepository, *entity.Ticket, uuid.UUID) {
	t.Helper()
	repo := mock.NewTicketRepository()
	uc := ticket.NewScanTicketUseCase(repo, nil)
	eventID := uuid.New()
	tk := factory.NewTestTicket(uuid.New(), eventID, uuid.New())
	repo.Seed(tk)
	return uc, repo, tk, eventID
}

func TestScanTicket_ValidLegacyCode(t *testing.T) {
	uc, _, tk, eventID := newScanFixture(t)

	got, err := uc.Execute(context.Background(), tk.QRCode, eventID)
	require.NoError(t, err)
	assert.Equal(t, entity.TicketStatusUsed, got.Status)
	require.NotNil(t, got.UsedAt)
}

func TestScanTicket_TrimsWhitespace(t *testing.T) {
	uc, _, tk, eventID := newScanFixture(t)

	got, err := uc.Execute(context.Background(), "  "+tk.QRCode+"  ", eventID)
	require.NoError(t, err)
	assert.Equal(t, entity.TicketStatusUsed, got.Status)
}

// A gate that does not scope its scans admits any valid ticket for any fixture.
func TestScanTicket_WrongEventIsRefused(t *testing.T) {
	uc, _, tk, _ := newScanFixture(t)

	got, err := uc.Execute(context.Background(), tk.QRCode, uuid.New())
	assert.ErrorIs(t, err, ticket.ErrTicketWrongEvent)
	require.NotNil(t, got, "the ticket is returned so the gate can name the real event")
}

// A refused scan must leave no trace: if the wrong-event check ran after
// ticket.Use(), the fan would be turned away *and* their ticket burned.
func TestScanTicket_WrongEventHasNoSideEffect(t *testing.T) {
	uc, repo, tk, _ := newScanFixture(t)

	_, err := uc.Execute(context.Background(), tk.QRCode, uuid.New())
	require.ErrorIs(t, err, ticket.ErrTicketWrongEvent)

	stored, err := repo.GetByID(context.Background(), tk.ID)
	require.NoError(t, err)
	assert.Equal(t, entity.TicketStatusValid, stored.Status)
	assert.Nil(t, stored.UsedAt)
}

// uuid.Nil keeps callers that predate the event scope working unchanged.
func TestScanTicket_NilEventSkipsScope(t *testing.T) {
	uc, _, tk, _ := newScanFixture(t)

	got, err := uc.Execute(context.Background(), tk.QRCode, uuid.Nil)
	require.NoError(t, err)
	assert.Equal(t, entity.TicketStatusUsed, got.Status)
}

func TestScanTicket_AlreadyUsed(t *testing.T) {
	uc, _, tk, eventID := newScanFixture(t)
	require.NoError(t, tk.Use())

	got, err := uc.Execute(context.Background(), tk.QRCode, eventID)
	assert.ErrorIs(t, err, ticket.ErrTicketAlreadyUsed)
	// The gate shows "already entered at HH:MM", so the instant has to come back.
	require.NotNil(t, got)
	assert.NotNil(t, got.UsedAt)
}

func TestScanTicket_Cancelled(t *testing.T) {
	uc, _, tk, eventID := newScanFixture(t)
	require.NoError(t, tk.Cancel())

	_, err := uc.Execute(context.Background(), tk.QRCode, eventID)
	assert.ErrorIs(t, err, ticket.ErrTicketCancelled)
}

func TestScanTicket_NotFound(t *testing.T) {
	uc, _, _, eventID := newScanFixture(t)

	_, err := uc.Execute(context.Background(), "CATRACA-TK-NOSUCHCODE", eventID)
	assert.Error(t, err)
}

// Without a configured signer the rotating payload cannot be trusted, and an
// untrusted payload is never an admit.
func TestScanTicket_LivePayloadWithoutSigner(t *testing.T) {
	uc, _, _, eventID := newScanFixture(t)

	_, err := uc.Execute(context.Background(), "CATRACA-LIVE-abc123", eventID)
	assert.ErrorIs(t, err, ticket.ErrQRExpired)
}
