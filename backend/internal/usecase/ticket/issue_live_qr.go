package ticket

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// LiveQRTTL is the rotation interval for live QR payloads. Scanner verification
// adds a small clock-skew tolerance on top of this.
const LiveQRTTL = 30 * time.Second

// ErrTicketNotOwned guards the live-QR endpoint against a user fetching another
// user's QR by id (defense in depth on top of the holder_user_id JOIN).
var ErrTicketNotOwned = errors.New("ticket not owned by user")

type IssueLiveQRUseCase struct {
	ticketRepo repository.TicketRepository
	signer     service.QRSigner
}

func NewIssueLiveQRUseCase(ticketRepo repository.TicketRepository, signer service.QRSigner) *IssueLiveQRUseCase {
	return &IssueLiveQRUseCase{ticketRepo: ticketRepo, signer: signer}
}

type LiveQR struct {
	Payload   string
	ExpiresAt time.Time
}

func (uc *IssueLiveQRUseCase) Execute(ctx context.Context, ticketID, userID uuid.UUID) (*LiveQR, error) {
	if uc.signer == nil || !uc.signer.IsConfigured() {
		return nil, errors.New("qr signer not configured")
	}
	t, err := uc.ticketRepo.GetByID(ctx, ticketID)
	if err != nil {
		return nil, err
	}
	if t.HolderUserID != userID {
		return nil, ErrTicketNotOwned
	}
	if t.Status != entity.TicketStatusValid {
		return nil, errors.New("ticket is not valid")
	}
	expiresAt := time.Now().Add(LiveQRTTL)
	payload, err := uc.signer.Sign(t.ID, expiresAt)
	if err != nil {
		return nil, err
	}
	return &LiveQR{Payload: payload, ExpiresAt: expiresAt}, nil
}
