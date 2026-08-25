package postgres

import (
	"context"
	"errors"
	"fmt"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/repository"
	"strings"
)

type OrganizerLeadRepository struct{ pool *pgxpool.Pool }

func NewOrganizerLeadRepository(p *pgxpool.Pool) *OrganizerLeadRepository {
	return &OrganizerLeadRepository{p}
}

const leadCols = `id,name,email,organization,phone,description,status,notes,created_at,updated_at`

func scanLead(row pgx.Row) (*entity.OrganizerLead, error) {
	l := new(entity.OrganizerLead)
	err := row.Scan(&l.ID, &l.Name, &l.Email, &l.Organization, &l.Phone, &l.Description, &l.Status, &l.Notes, &l.CreatedAt, &l.UpdatedAt)
	return l, err
}
func (r *OrganizerLeadRepository) Create(ctx context.Context, l *entity.OrganizerLead) error {
	return r.pool.QueryRow(ctx, `INSERT INTO organizer_leads (id,name,email,organization,phone,description,status) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING created_at,updated_at`, l.ID, l.Name, l.Email, l.Organization, l.Phone, l.Description, l.Status).Scan(&l.CreatedAt, &l.UpdatedAt)
}
func (r *OrganizerLeadRepository) GetByID(ctx context.Context, id uuid.UUID) (*entity.OrganizerLead, error) {
	l, e := scanLead(r.pool.QueryRow(ctx, `SELECT `+leadCols+` FROM organizer_leads WHERE id=$1`, id))
	if errors.Is(e, pgx.ErrNoRows) {
		return nil, repository.ErrNotFound
	}
	return l, e
}
func (r *OrganizerLeadRepository) List(ctx context.Context, status, q string, limit, offset int) ([]*entity.OrganizerLead, int64, error) {
	pattern := "%" + strings.TrimSpace(q) + "%"
	var total int64
	if err := r.pool.QueryRow(ctx, `SELECT count(*) FROM organizer_leads WHERE ($1='' OR status=$1) AND ($2='' OR name ILIKE $3 OR email ILIKE $3 OR organization ILIKE $3)`, status, q, pattern).Scan(&total); err != nil {
		return nil, 0, err
	}
	rows, err := r.pool.Query(ctx, `SELECT `+leadCols+` FROM organizer_leads WHERE ($1='' OR status=$1) AND ($2='' OR name ILIKE $3 OR email ILIKE $3 OR organization ILIKE $3) ORDER BY created_at DESC LIMIT $4 OFFSET $5`, status, q, pattern, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := make([]*entity.OrganizerLead, 0)
	for rows.Next() {
		l := new(entity.OrganizerLead)
		if err := rows.Scan(&l.ID, &l.Name, &l.Email, &l.Organization, &l.Phone, &l.Description, &l.Status, &l.Notes, &l.CreatedAt, &l.UpdatedAt); err != nil {
			return nil, 0, err
		}
		out = append(out, l)
	}
	return out, total, rows.Err()
}
func (r *OrganizerLeadRepository) Update(ctx context.Context, l *entity.OrganizerLead) error {
	tag, err := r.pool.Exec(ctx, `UPDATE organizer_leads SET status=$2,notes=$3 WHERE id=$1`, l.ID, l.Status, l.Notes)
	if err == nil && tag.RowsAffected() == 0 {
		return repository.ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("update organizer lead: %w", err)
	}
	return nil
}
