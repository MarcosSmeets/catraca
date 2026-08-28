package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
)

type MarketRepository struct{ pool *pgxpool.Pool }

func NewMarketRepository(pool *pgxpool.Pool) *MarketRepository { return &MarketRepository{pool: pool} }

func (r *MarketRepository) CreateMarket(ctx context.Context, country repository.Country, currencyName string, minorUnit int, _ uuid.UUID) error {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if _, err = tx.Exec(ctx, `INSERT INTO currencies(code,name,minor_unit) VALUES($1,$2,$3) ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,minor_unit=EXCLUDED.minor_unit`, country.DefaultCurrency, currencyName, minorUnit); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO countries(code,name,default_currency,default_locale) VALUES($1,$2,$3,$4)`, country.Code, country.Name, country.DefaultCurrency, country.DefaultLocale); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO markets(country_code) VALUES($1)`, country.Code); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *MarketRepository) ListCountries(ctx context.Context) ([]repository.Country, error) {
	rows, err := r.pool.Query(ctx, `SELECT code, name, default_currency, default_locale FROM countries WHERE active ORDER BY name`)
	if err != nil {
		return nil, fmt.Errorf("list countries: %w", err)
	}
	defer rows.Close()
	var out []repository.Country
	for rows.Next() {
		var c repository.Country
		if err := rows.Scan(&c.Code, &c.Name, &c.DefaultCurrency, &c.DefaultLocale); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func (r *MarketRepository) ListMarkets(ctx context.Context) ([]entity.Market, error) {
	rows, err := r.pool.Query(ctx, `SELECT country_code FROM markets ORDER BY country_code`)
	if err != nil {
		return nil, fmt.Errorf("list markets: %w", err)
	}
	defer rows.Close()
	var codes []string
	for rows.Next() {
		var code string
		if err := rows.Scan(&code); err != nil {
			return nil, err
		}
		codes = append(codes, code)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	out := make([]entity.Market, 0, len(codes))
	for _, code := range codes {
		market, err := r.Get(ctx, code)
		if err != nil {
			return nil, err
		}
		out = append(out, *market)
	}
	return out, nil
}

func (r *MarketRepository) GetActive(ctx context.Context, code string) (*entity.Market, error) {
	return r.get(ctx, code, true)
}
func (r *MarketRepository) Get(ctx context.Context, code string) (*entity.Market, error) {
	return r.get(ctx, code, false)
}

func (r *MarketRepository) get(ctx context.Context, code string, activeRequired bool) (*entity.Market, error) {
	query := `SELECT m.country_code, c.name, mr.id, mr.version, mr.status, mr.config, mr.reason, mr.created_by, mr.created_at, mr.activated_at
		FROM markets m JOIN countries c ON c.code=m.country_code LEFT JOIN market_revisions mr ON mr.id=m.active_revision_id WHERE m.country_code=$1`
	var market entity.Market
	var revisionID *uuid.UUID
	var version *int
	var status, configJSON, reason *string
	var createdBy *uuid.UUID
	var createdAt, activatedAt *time.Time
	err := r.pool.QueryRow(ctx, query, code).Scan(&market.CountryCode, &market.CountryName, &revisionID, &version, &status, &configJSON, &reason, &createdBy, &createdAt, &activatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("get market: %w", err)
	}
	if revisionID == nil {
		if activeRequired {
			return nil, repository.ErrNotFound
		}
		return &market, nil
	}
	revision := entity.MarketRevision{ID: *revisionID, CountryCode: market.CountryCode, Version: *version, Status: *status, Reason: *reason, CreatedBy: createdBy, CreatedAt: *createdAt, ActivatedAt: activatedAt}
	if err := json.Unmarshal([]byte(*configJSON), &revision.Config); err != nil {
		return nil, fmt.Errorf("decode market config: %w", err)
	}
	if err := r.pool.QueryRow(ctx, `SELECT minor_unit FROM currencies WHERE code=$1`, revision.Config.DefaultCurrency).Scan(&market.CurrencyMinorUnit); err != nil {
		return nil, fmt.Errorf("get market currency: %w", err)
	}
	market.ActiveRevision = &revision
	routes, err := r.listRoutes(ctx, revision.ID)
	if err != nil {
		return nil, err
	}
	market.Routes = routes
	return &market, nil
}

func (r *MarketRepository) listRoutes(ctx context.Context, revisionID uuid.UUID) ([]entity.MarketPaymentRoute, error) {
	rows, err := r.pool.Query(ctx, `SELECT operation,currency,provider,method,priority,enabled,provider_ready,buyer_country_codes FROM market_payment_routes WHERE revision_id=$1 ORDER BY operation,priority`, revisionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []entity.MarketPaymentRoute
	for rows.Next() {
		var route entity.MarketPaymentRoute
		var buyers []byte
		if err := rows.Scan(&route.Operation, &route.Currency, &route.Provider, &route.Method, &route.Priority, &route.Enabled, &route.ProviderReady, &buyers); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(buyers, &route.BuyerCountryCodes); err != nil {
			return nil, err
		}
		out = append(out, route)
	}
	return out, rows.Err()
}

func (r *MarketRepository) ListRevisions(ctx context.Context, code string) ([]entity.MarketRevision, error) {
	rows, err := r.pool.Query(ctx, `SELECT id,version,status,config,reason,created_by,created_at,activated_at FROM market_revisions WHERE country_code=$1 ORDER BY version DESC`, code)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []entity.MarketRevision
	for rows.Next() {
		var v entity.MarketRevision
		var raw []byte
		v.CountryCode = code
		if err := rows.Scan(&v.ID, &v.Version, &v.Status, &raw, &v.Reason, &v.CreatedBy, &v.CreatedAt, &v.ActivatedAt); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(raw, &v.Config); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (r *MarketRepository) CreateDraft(ctx context.Context, code string, expectedVersion int, config entity.MarketConfig, routes []entity.MarketPaymentRoute, actor uuid.UUID, reason string) (*entity.MarketRevision, error) {
	if err := config.Validate(); err != nil {
		return nil, err
	}
	for _, route := range routes {
		if route.Operation != "charge" && route.Operation != "payout" {
			return nil, errors.New("market route operation must be charge or payout")
		}
		if route.Provider == "" || route.Method == "" || !marketContains(config.Currencies, route.Currency) {
			return nil, errors.New("market route must use a configured currency, provider, and method")
		}
	}
	raw, err := json.Marshal(config)
	if err != nil {
		return nil, err
	}
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var currentVersion int
	err = tx.QueryRow(ctx, `SELECT COALESCE((SELECT MAX(version) FROM market_revisions WHERE country_code=m.country_code),0) FROM markets m WHERE m.country_code=$1 FOR UPDATE`, code).Scan(&currentVersion)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if expectedVersion != currentVersion {
		return nil, repository.ErrVersionConflict
	}
	var next int
	if err = tx.QueryRow(ctx, `SELECT COALESCE(MAX(version),0)+1 FROM market_revisions WHERE country_code=$1`, code).Scan(&next); err != nil {
		return nil, err
	}
	v := entity.MarketRevision{ID: uuid.New(), CountryCode: code, Version: next, Status: "draft", Config: config, Reason: reason, CreatedBy: &actor}
	err = tx.QueryRow(ctx, `INSERT INTO market_revisions(id,country_code,version,status,config,reason,created_by) VALUES($1,$2,$3,'draft',$4,$5,$6) RETURNING created_at`, v.ID, code, next, raw, reason, actor).Scan(&v.CreatedAt)
	if err != nil {
		return nil, err
	}
	for _, route := range routes {
		buyers, _ := json.Marshal(route.BuyerCountryCodes)
		_, err = tx.Exec(ctx, `INSERT INTO market_payment_routes(revision_id,operation,currency,provider,method,priority,enabled,provider_ready,buyer_country_codes) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`, v.ID, route.Operation, route.Currency, route.Provider, route.Method, route.Priority, route.Enabled, route.ProviderReady, buyers)
		if err != nil {
			return nil, err
		}
	}
	_, err = tx.Exec(ctx, `INSERT INTO market_revision_audit(country_code,revision_id,action,actor_user_id,reason) VALUES($1,$2,'draft_created',$3,$4)`, code, v.ID, actor, reason)
	if err != nil {
		return nil, err
	}
	if err = tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &v, nil
}

func marketContains(values []string, wanted string) bool {
	for _, value := range values {
		if strings.EqualFold(value, wanted) {
			return true
		}
	}
	return false
}

func (r *MarketRepository) Activate(ctx context.Context, code string, revisionID uuid.UUID, expectedVersion int, actor uuid.UUID, reason string) (*entity.Market, error) {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var activeID *uuid.UUID
	var latestVersion int
	err = tx.QueryRow(ctx, `SELECT m.active_revision_id,COALESCE((SELECT MAX(version) FROM market_revisions WHERE country_code=m.country_code),0) FROM markets m WHERE m.country_code=$1 FOR UPDATE`, code).Scan(&activeID, &latestVersion)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	if latestVersion != expectedVersion {
		return nil, repository.ErrVersionConflict
	}
	var raw []byte
	var revisionVersion int
	var status string
	if err = tx.QueryRow(ctx, `SELECT config,status,version FROM market_revisions WHERE id=$1 AND country_code=$2`, revisionID, code).Scan(&raw, &status, &revisionVersion); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, repository.ErrNotFound
		}
		return nil, err
	}
	if status != "draft" {
		return nil, errors.New("only draft revisions can be activated")
	}
	if revisionVersion != expectedVersion {
		return nil, repository.ErrVersionConflict
	}
	var config entity.MarketConfig
	if err = json.Unmarshal(raw, &config); err != nil {
		return nil, err
	}
	if err = config.Validate(); err != nil {
		return nil, err
	}
	var readyCharges, readyPayouts int
	err = tx.QueryRow(ctx, `SELECT COUNT(*) FILTER(WHERE operation='charge' AND enabled AND provider_ready),COUNT(*) FILTER(WHERE operation='payout' AND enabled AND provider_ready) FROM market_payment_routes WHERE revision_id=$1`, revisionID).Scan(&readyCharges, &readyPayouts)
	if err != nil {
		return nil, err
	}
	if config.Capabilities.PaymentsEnabled && readyCharges == 0 {
		return nil, errors.New("payments require a ready charge route")
	}
	if config.Capabilities.PayoutsEnabled && readyPayouts == 0 {
		return nil, errors.New("payouts require a ready payout route")
	}
	if activeID != nil {
		_, err = tx.Exec(ctx, `UPDATE market_revisions SET status='retired' WHERE id=$1`, *activeID)
		if err != nil {
			return nil, err
		}
	}
	_, err = tx.Exec(ctx, `UPDATE market_revisions SET status='active',activated_at=NOW(),reason=CASE WHEN $2='' THEN reason ELSE $2 END WHERE id=$1`, revisionID, reason)
	if err != nil {
		return nil, err
	}
	_, err = tx.Exec(ctx, `UPDATE markets SET active_revision_id=$2 WHERE country_code=$1`, code, revisionID)
	if err != nil {
		return nil, err
	}
	_, err = tx.Exec(ctx, `INSERT INTO market_revision_audit(country_code,revision_id,action,actor_user_id,reason) VALUES($1,$2,'activated',$3,$4)`, code, revisionID, actor, reason)
	if err != nil {
		return nil, err
	}
	if err = tx.Commit(ctx); err != nil {
		return nil, err
	}
	return r.GetActive(ctx, code)
}
