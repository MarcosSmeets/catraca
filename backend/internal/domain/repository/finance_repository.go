package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

type FinanceRepository interface {
	GetPaymentAccount(context.Context, uuid.UUID) (*entity.OrganizationPaymentAccount, error)
	GetSummary(context.Context, uuid.UUID) ([]entity.FinanceSummary, error)
	ListTransactions(context.Context, uuid.UUID, int, int) ([]entity.LedgerTransaction, error)
	ListPayouts(context.Context, uuid.UUID, int, int) ([]entity.PayoutTransfer, error)
}
