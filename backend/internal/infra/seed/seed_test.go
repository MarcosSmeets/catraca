package seed

import (
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
)

func TestCreateEvents_RacesAreSingleAndGeneralAdmission(t *testing.T) {
	venues := createVenues(uuid.New())
	events := createEvents(venues)

	var races int
	for _, e := range events {
		if e.Sport != entity.SportType("corrida-de-rua") {
			continue
		}
		races++
		assert.True(t, e.IsSingle(), "%s should be a single event", e.Title)
		assert.True(t, e.IsGeneralAdmission(), "%s should sell by category", e.Title)
		assert.Empty(t, e.HomeTeam, "%s should carry no opponent", e.Title)
		assert.Empty(t, e.AwayTeam, "%s should carry no opponent", e.Title)
	}
	assert.NotZero(t, races, "the demo catalog should ship at least one road race")
}

func TestCreateEvents_MatchesKeepTheirTeams(t *testing.T) {
	venues := createVenues(uuid.New())
	for _, e := range createEvents(venues) {
		if e.Sport == entity.SportType("corrida-de-rua") {
			continue
		}
		assert.False(t, e.IsSingle(), "%s should still be a match", e.Title)
		assert.NotEmpty(t, e.HomeTeam, "%s lost its home team", e.Title)
		assert.NotEmpty(t, e.AwayTeam, "%s lost its away team", e.Title)
	}
}

func TestGenerateRaceEntries_LaysOutDistancesAndLots(t *testing.T) {
	eventID := uuid.New()
	entries := generateRaceEntries(eventID, raceDistancesFor("Maratona"))
	require.NotEmpty(t, entries)

	sections := map[string]map[string]int64{}
	for _, entry := range entries {
		require.NoError(t, entry.Validate(), "every entry must be a valid seat")
		assert.Equal(t, eventID, entry.EventID)
		assert.Equal(t, entity.SeatStatusAvailable, entry.Status)
		if sections[entry.Section] == nil {
			sections[entry.Section] = map[string]int64{}
		}
		sections[entry.Section][entry.Row] = entry.PriceCents
	}

	// A marathon sells its headline distance.
	assert.Contains(t, sections, "42 KM")
	// Every distance runs the full lot ladder.
	for distance, lots := range sections {
		assert.Len(t, lots, len(raceLots), "%s should offer every lot", distance)
	}
	// Later lots cost more than earlier ones, except where the distance is free.
	assert.Greater(t, sections["21 KM"]["Lote 3"], sections["21 KM"]["Lote 1"])
}

// The free first distance is what keeps the demo's end-to-end purchase working
// without a payment gateway; losing it silently breaks the walkthrough.
func TestGenerateRaceEntries_FirstDistanceIsFree(t *testing.T) {
	for _, league := range []string{"Maratona", "Meia Maratona", "Corrida Noturna", "Circuito das Estações"} {
		distances := raceDistancesFor(league)
		require.NotEmpty(t, distances)
		entries := generateRaceEntries(uuid.New(), distances)

		var freeFound bool
		for _, entry := range entries {
			if entry.Section == distances[0].label && entry.PriceCents == 0 {
				freeFound = true
				break
			}
		}
		assert.True(t, freeFound, "%s should have a free entry lane", league)
	}
}
