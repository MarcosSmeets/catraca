package ticket

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// ErrTicketAlreadyUsed is returned when a ticket has already been scanned.
var ErrTicketAlreadyUsed = errors.New("ticket already used")

// ErrTicketCancelled is returned when a ticket is cancelled and cannot be used.
var ErrTicketCancelled = errors.New("ticket is cancelled")

// ErrQRExpired is returned when the rotating signed payload is past its window.
var ErrQRExpired = errors.New("qr payload expired")

const livePayloadPrefix = "CATRACA-LIVE-"

// ScanTicketUseCase validates a ticket by its QR code and marks it as USED.
// Accepts either:
//   - a rotating signed payload (CATRACA-LIVE-...) — preferred
//   - a legacy static QR (CATRACA-TK-...) — kept while old tickets in circulation
type ScanTicketUseCase struct {
	ticketRepo repository.TicketRepository
	signer     service.QRSigner
}

func NewScanTicketUseCase(ticketRepo repository.TicketRepository, signer service.QRSigner) *ScanTicketUseCase {
	return &ScanTicketUseCase{ticketRepo: ticketRepo, signer: signer}
}

func (uc *ScanTicketUseCase) Execute(ctx context.Context, qrCode string) (*entity.Ticket, error) {
	qrCode = strings.TrimSpace(qrCode)
	var ticket *entity.Ticket
	var err error
	if strings.HasPrefix(qrCode, livePayloadPrefix) {
		if uc.signer == nil || !uc.signer.IsConfigured() {
			return nil, ErrQRExpired
		}
		ticketID, vErr := uc.signer.Verify(qrCode)
		if vErr != nil {
			return nil, ErrQRExpired
		}
		ticket, err = uc.ticketRepo.GetByID(ctx, ticketID)
	} else {
		ticket, err = uc.ticketRepo.GetByQRCode(ctx, qrCode)
	}
	if err != nil {
		return nil, err
	}

	if ticket.Status == entity.TicketStatusUsed {
		return ticket, ErrTicketAlreadyUsed
	}
	if ticket.Status == entity.TicketStatusCancelled {
		return nil, ErrTicketCancelled
	}

	if err := ticket.Use(); err != nil {
		return nil, fmt.Errorf("scan ticket: %w", err)
	}

	if err := uc.ticketRepo.UpdateStatus(ctx, ticket.ID, ticket.Status, ticket.UsedAt); err != nil {
		return nil, fmt.Errorf("scan ticket: %w", err)
	}

	return ticket, nil
}
