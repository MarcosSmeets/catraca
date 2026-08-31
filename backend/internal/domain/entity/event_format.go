package entity

// EventFormat says whether an event is a contest between two named sides or a
// single happening that stands on its own title.
//
// A road race, a swim meet, or a one-off exhibition has no opponent: forcing a
// home and an away team on it produces "CORRIDA vs 10KM" on the event page.
// MATCH keeps the original behavior and is the zero-value default, so every
// event created before this type existed is unaffected.
type EventFormat string

const (
	EventFormatMatch  EventFormat = "MATCH"
	EventFormatSingle EventFormat = "SINGLE"
)

func (f EventFormat) IsValid() bool {
	switch f {
	case EventFormatMatch, EventFormatSingle:
		return true
	}
	return false
}

func (f EventFormat) String() string {
	return string(f)
}

// SeatingMode says how a buyer picks what they are buying.
//
// RESERVED is the arena map: the buyer clicks an individual seat. GENERAL is a
// category list — "10 KM · Lote 1" — where the buyer picks a quantity and the
// system assigns which seat rows back the tickets. Seats remain the source of
// truth for availability and locking in both modes; only the picking UI differs.
type SeatingMode string

const (
	SeatingModeReserved SeatingMode = "RESERVED"
	SeatingModeGeneral  SeatingMode = "GENERAL"
)

func (m SeatingMode) IsValid() bool {
	switch m {
	case SeatingModeReserved, SeatingModeGeneral:
		return true
	}
	return false
}

func (m SeatingMode) String() string {
	return string(m)
}
