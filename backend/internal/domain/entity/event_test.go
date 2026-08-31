package entity_test

import (
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestNewEvent_Valid(t *testing.T) {
	venueID := uuid.New()
	startsAt := time.Now().Add(24 * time.Hour)
	e, err := entity.NewEvent("Atletico vs Flamengo", entity.SportFootball, "Série A", venueID, startsAt, 10, "Atlético MG", "Flamengo", "https://example.com/img.jpg")
	require.NoError(t, err)
	assert.Equal(t, "Atletico vs Flamengo", e.Title)
	assert.Equal(t, entity.EventStatusDraft, e.Status)
	assert.Equal(t, entity.SportFootball, e.Sport)
}

func TestNewEvent_EmptyTitle(t *testing.T) {
	_, err := entity.NewEvent("", entity.SportFootball, "Série A", uuid.New(), time.Now(), 10, "A", "B", "")
	assert.EqualError(t, err, "event title is required")
}

func TestNewEvent_InvalidSport(t *testing.T) {
	_, err := entity.NewEvent("Test", entity.SportType("INVALID"), "Série A", uuid.New(), time.Now(), 10, "A", "B", "")
	assert.EqualError(t, err, "invalid sport type")
}

func TestNewEvent_InvalidServiceFee(t *testing.T) {
	_, err := entity.NewEvent("Test", entity.SportFootball, "Série A", uuid.New(), time.Now(), 150, "A", "B", "")
	assert.EqualError(t, err, "service fee percent must be between 0 and 100")
}

func TestEvent_Publish(t *testing.T) {
	venueID := uuid.New()
	e, _ := entity.NewEvent("Test", entity.SportFootball, "Série A", venueID, time.Now().Add(time.Hour), 10, "A", "B", "")
	require.Equal(t, entity.EventStatusDraft, e.Status)

	err := e.Publish()
	require.NoError(t, err)
	assert.Equal(t, entity.EventStatusOnSale, e.Status)
}

func TestEvent_PublishNotDraft(t *testing.T) {
	venueID := uuid.New()
	e, _ := entity.NewEvent("Test", entity.SportFootball, "Série A", venueID, time.Now().Add(time.Hour), 10, "A", "B", "")
	_ = e.Publish()

	err := e.Publish()
	assert.Error(t, err)
}

func TestEvent_MarkSoldOut(t *testing.T) {
	venueID := uuid.New()
	e, _ := entity.NewEvent("Test", entity.SportFootball, "Série A", venueID, time.Now().Add(time.Hour), 10, "A", "B", "")
	_ = e.Publish()

	err := e.MarkSoldOut()
	require.NoError(t, err)
	assert.Equal(t, entity.EventStatusSoldOut, e.Status)
}

func TestEvent_Cancel(t *testing.T) {
	venueID := uuid.New()
	e, _ := entity.NewEvent("Test", entity.SportFootball, "Série A", venueID, time.Now().Add(time.Hour), 10, "A", "B", "")

	err := e.Cancel()
	require.NoError(t, err)
	assert.Equal(t, entity.EventStatusCancelled, e.Status)
}

func TestNewSingleEvent_NeedsNoOpponent(t *testing.T) {
	e, err := entity.NewSingleEvent("Circuito das Estações — Etapa Outono", entity.SportType("corrida-de-rua"), "Circuito das Estações", uuid.New(), time.Now().Add(24*time.Hour), 8, "")
	require.NoError(t, err)
	assert.Equal(t, entity.EventFormatSingle, e.Format)
	assert.True(t, e.IsSingle())
	assert.Empty(t, e.HomeTeam)
	assert.Empty(t, e.AwayTeam)
}

func TestEvent_MatchStillRequiresBothTeams(t *testing.T) {
	_, err := entity.NewEvent("Test", entity.SportFootball, "Série B", uuid.New(), time.Now().Add(time.Hour), 10, "Novorizontino", "", "")
	assert.EqualError(t, err, "away team is required")
}

// A struct literal built before these fields existed must keep validating as a
// reserved-seating match, or every existing caller breaks at once.
func TestEvent_ZeroValueFormatDefaultsToMatch(t *testing.T) {
	e := &entity.Event{
		Title:    "Novorizontino vs Avaí",
		Sport:    entity.SportFootball,
		League:   "Série B",
		VenueID:  uuid.New(),
		StartsAt: time.Now().Add(time.Hour),
		Timezone: "America/Sao_Paulo",
		HomeTeam: "Novorizontino",
		AwayTeam: "Avaí",
		Currency: "BRL", CountryCode: "BR",
	}
	require.NoError(t, e.Validate())
	assert.Equal(t, entity.EventFormatMatch, e.Format)
	assert.Equal(t, entity.SeatingModeReserved, e.SeatingMode)
	assert.False(t, e.IsGeneralAdmission())
}

func TestEvent_InvalidSeatingMode(t *testing.T) {
	e := &entity.Event{
		Title: "Corrida", Sport: entity.SportType("corrida-de-rua"), League: "Maratona",
		VenueID: uuid.New(), StartsAt: time.Now().Add(time.Hour), Timezone: "America/Sao_Paulo",
		Format: entity.EventFormatSingle, SeatingMode: entity.SeatingMode("PISTA"),
		Currency: "BRL", CountryCode: "BR",
	}
	assert.EqualError(t, e.Validate(), "invalid seating mode")
}

func TestEvent_GeneralAdmission(t *testing.T) {
	e, err := entity.NewSingleEvent("Meia Maratona de Floripa", entity.SportType("corrida-de-rua"), "Meia Maratona", uuid.New(), time.Now().Add(24*time.Hour), 8, "")
	require.NoError(t, err)
	e.SeatingMode = entity.SeatingModeGeneral
	require.NoError(t, e.Validate())
	assert.True(t, e.IsGeneralAdmission())
}
