package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	pgdb "github.com/marcos-smeets/catraca/backend/internal/infra/postgres/db"
)

var _ repository.OrderRepository = (*OrderRepository)(nil)

type OrderRepository struct {
	pool    *pgxpool.Pool
	queries *pgdb.Queries
}

func NewOrderRepository(pool *pgxpool.Pool) *OrderRepository {
	return &OrderRepository{
		pool:    pool,
		queries: pgdb.New(pool),
	}
}

func (r *OrderRepository) Create(ctx context.Context, o *entity.Order) error {
	var resaleListingPg pgtype.UUID
	if o.ResaleListingID != nil {
		resaleListingPg = pgtype.UUID{Bytes: *o.ResaleListingID, Valid: true}
	}
	var payoutPg pgtype.Int8
	if o.SellerPayoutCents != nil {
		payoutPg = pgtype.Int8{Int64: *o.SellerPayoutCents, Valid: true}
	}
	var eventIDPg, organizationIDPg, revisionIDPg pgtype.UUID
	if o.EventID != nil {
		eventIDPg = pgtype.UUID{Bytes: *o.EventID, Valid: true}
	}
	if o.OrganizationID != nil {
		organizationIDPg = pgtype.UUID{Bytes: *o.OrganizationID, Valid: true}
	}
	if o.MarketRevisionID != nil {
		revisionIDPg = pgtype.UUID{Bytes: *o.MarketRevisionID, Valid: true}
	}
	_, err := r.queries.CreateOrder(ctx, pgdb.CreateOrderParams{
		ID:                o.ID,
		UserID:            o.UserID,
		TotalCents:        o.TotalCents,
		GatewayPaymentID:  o.GatewayPaymentID,
		Status:            o.Status.String(),
		BuyerName:         o.BuyerName,
		BuyerEmail:        o.BuyerEmail,
		BuyerCpf:          o.BuyerCPF,
		BuyerPhone:        o.BuyerPhone,
		BuyerCep:          o.BuyerCEP,
		BuyerStreet:       o.BuyerStreet,
		BuyerNeighborhood: o.BuyerNeighborhood,
		BuyerCity:         o.BuyerCity,
		BuyerState:        o.BuyerState,
		Kind:              string(o.Kind),
		ResaleListingID:   resaleListingPg,
		SellerPayoutCents: payoutPg,
		BuyerCountryCode:  o.BuyerCountryCode,
		BuyerDocumentType: o.BuyerDocumentType,
		EventID:           eventIDPg,
		OrganizationID:    organizationIDPg,
		MarketCountryCode: pgtype.Text{String: o.MarketCountryCode, Valid: o.MarketCountryCode != ""},
		Currency:          pgtype.Text{String: o.Currency, Valid: o.Currency != ""},
		CurrencyMinorUnit: pgtype.Int2{Int16: o.CurrencyMinorUnit, Valid: o.Currency != ""},
		MarketRevisionID:  revisionIDPg,
	})
	if err != nil {
		return fmt.Errorf("OrderRepository.Create: %w", err)
	}
	for _, resID := range o.ReservationIDs {
		if err := r.queries.CreateOrderReservation(ctx, pgdb.CreateOrderReservationParams{
			OrderID:       o.ID,
			ReservationID: resID,
		}); err != nil {
			return fmt.Errorf("OrderRepository.Create link reservation: %w", err)
		}
	}
	return nil
}

func (r *OrderRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.Order, error) {
	row, err := r.queries.GetOrderByID(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("OrderRepository.GetByID: %w", err)
	}
	resIDs, err := r.queries.ListOrderReservationIDs(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("OrderRepository.GetByID list reservation IDs: %w", err)
	}
	return dbOrderToEntity(row, resIDs), nil
}

func (r *OrderRepository) GetByGatewayPaymentID(ctx context.Context, gatewayPaymentID string) (*entity.Order, error) {
	row, err := r.queries.GetOrderByGatewayPaymentID(ctx, gatewayPaymentID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, fmt.Errorf("OrderRepository.GetByGatewayPaymentID: %w", err)
	}
	resIDs, err := r.queries.ListOrderReservationIDs(ctx, row.ID)
	if err != nil {
		return nil, fmt.Errorf("OrderRepository.GetByGatewayPaymentID list reservation IDs: %w", err)
	}
	return dbOrderToEntity(row, resIDs), nil
}

func (r *OrderRepository) ListByUserID(ctx context.Context, userID uuid.UUID) ([]*entity.Order, error) {
	rows, err := r.queries.ListOrdersByUserID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("OrderRepository.ListByUserID: %w", err)
	}
	orders := make([]*entity.Order, 0, len(rows))
	for _, row := range rows {
		resIDs, err := r.queries.ListOrderReservationIDs(ctx, row.ID)
		if err != nil {
			return nil, fmt.Errorf("OrderRepository.ListByUserID list reservation IDs: %w", err)
		}
		orders = append(orders, dbOrderToEntity(row, resIDs))
	}
	return orders, nil
}

func (r *OrderRepository) ListPaidByEventID(ctx context.Context, eventID uuid.UUID) ([]*entity.Order, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT DISTINCT o.*
		FROM orders o
		INNER JOIN tickets t ON t.order_id = o.id
		WHERE t.event_id = $1 AND o.status = 'PAID'
		ORDER BY o.created_at
	`, eventID)
	if err != nil {
		return nil, fmt.Errorf("OrderRepository.ListPaidByEventID: %w", err)
	}
	defer rows.Close()

	var orders []*entity.Order
	for rows.Next() {
		var o pgdb.Order
		if err := rows.Scan(
			&o.ID, &o.UserID, &o.TotalCents, &o.GatewayPaymentID, &o.Status,
			&o.CreatedAt, &o.UpdatedAt,
			&o.BuyerName, &o.BuyerEmail, &o.BuyerCpf, &o.BuyerPhone,
			&o.BuyerCep, &o.BuyerStreet, &o.BuyerNeighborhood, &o.BuyerCity, &o.BuyerState,
			&o.Kind, &o.ResaleListingID, &o.SellerPayoutCents, &o.Gateway,
			&o.BuyerCountryCode, &o.BuyerDocumentType,
			&o.EventID, &o.OrganizationID, &o.MarketCountryCode, &o.Currency,
			&o.CurrencyMinorUnit, &o.MarketRevisionID, &o.TotalMinor,
		); err != nil {
			return nil, fmt.Errorf("OrderRepository.ListPaidByEventID scan: %w", err)
		}
		orders = append(orders, dbOrderToEntity(o, nil))
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return orders, nil
}

func (r *OrderRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status entity.OrderStatus) error {
	err := r.queries.UpdateOrderStatus(ctx, pgdb.UpdateOrderStatusParams{
		ID:     id,
		Status: status.String(),
	})
	if err != nil {
		return fmt.Errorf("OrderRepository.UpdateStatus: %w", err)
	}
	return nil
}

func (r *OrderRepository) UpdateGatewayPaymentID(ctx context.Context, id uuid.UUID, gatewayPaymentID string) error {
	if err := r.queries.UpdateOrderGatewayPaymentID(ctx, pgdb.UpdateOrderGatewayPaymentIDParams{
		ID:               id,
		GatewayPaymentID: gatewayPaymentID,
	}); err != nil {
		return fmt.Errorf("OrderRepository.UpdateGatewayPaymentID: %w", err)
	}
	return nil
}

func (r *OrderRepository) HasPendingOrderForReservation(ctx context.Context, reservationID uuid.UUID) (bool, error) {
	hasPending, err := r.queries.HasPendingOrderForReservation(ctx, reservationID)
	if err != nil {
		return false, fmt.Errorf("OrderRepository.HasPendingOrderForReservation: %w", err)
	}
	return hasPending, nil
}

func dbOrderToEntity(o pgdb.Order, resIDs []uuid.UUID) *entity.Order {
	out := &entity.Order{
		ID:                o.ID,
		UserID:            o.UserID,
		Kind:              entity.OrderKind(o.Kind),
		ReservationIDs:    resIDs,
		TotalCents:        o.TotalCents,
		GatewayPaymentID:  o.GatewayPaymentID,
		Status:            entity.OrderStatus(o.Status),
		CreatedAt:         o.CreatedAt,
		UpdatedAt:         o.UpdatedAt,
		BuyerName:         o.BuyerName,
		BuyerEmail:        o.BuyerEmail,
		BuyerCPF:          o.BuyerCpf,
		BuyerCountryCode:  o.BuyerCountryCode,
		BuyerDocumentType: o.BuyerDocumentType,
		BuyerPhone:        o.BuyerPhone,
		BuyerCEP:          o.BuyerCep,
		BuyerStreet:       o.BuyerStreet,
		BuyerNeighborhood: o.BuyerNeighborhood,
		BuyerCity:         o.BuyerCity,
		BuyerState:        o.BuyerState,
		TotalMinor:        o.TotalCents,
	}
	if o.EventID.Valid {
		id := uuid.UUID(o.EventID.Bytes)
		out.EventID = &id
	}
	if o.OrganizationID.Valid {
		id := uuid.UUID(o.OrganizationID.Bytes)
		out.OrganizationID = &id
	}
	if o.CurrencyMinorUnit.Valid {
		out.CurrencyMinorUnit = o.CurrencyMinorUnit.Int16
	}
	if o.MarketCountryCode.Valid {
		out.MarketCountryCode = o.MarketCountryCode.String
	}
	if o.Currency.Valid {
		out.Currency = o.Currency.String
	}
	if o.TotalMinor.Valid {
		out.TotalMinor = o.TotalMinor.Int64
	}
	if o.MarketRevisionID.Valid {
		id := uuid.UUID(o.MarketRevisionID.Bytes)
		out.MarketRevisionID = &id
	}
	if o.ResaleListingID.Valid {
		u := uuid.UUID(o.ResaleListingID.Bytes)
		out.ResaleListingID = &u
	}
	if o.SellerPayoutCents.Valid {
		v := o.SellerPayoutCents.Int64
		out.SellerPayoutCents = &v
	}
	return out
}
