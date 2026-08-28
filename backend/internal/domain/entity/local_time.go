package entity

import (
	"errors"
	"time"
)

const LocalDateTimeLayout = "2006-01-02T15:04"

// ParseEventLocalTimes interprets wall-clock values in the event's IANA zone
// and returns UTC instants suitable for persistence.
func ParseEventLocalTimes(startsAtLocal, endsAtLocal, timezone string) (time.Time, time.Time, error) {
	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return time.Time{}, time.Time{}, errors.New("invalid IANA timezone")
	}
	start, err := time.ParseInLocation(LocalDateTimeLayout, startsAtLocal, loc)
	if err != nil {
		return time.Time{}, time.Time{}, errors.New("invalid startsAtLocal format (use YYYY-MM-DDTHH:mm)")
	}
	end, err := time.ParseInLocation(LocalDateTimeLayout, endsAtLocal, loc)
	if err != nil {
		return time.Time{}, time.Time{}, errors.New("invalid endsAtLocal format (use YYYY-MM-DDTHH:mm)")
	}
	// ParseInLocation normalizes nonexistent DST times. Round-tripping rejects them.
	if start.In(loc).Format(LocalDateTimeLayout) != startsAtLocal || end.In(loc).Format(LocalDateTimeLayout) != endsAtLocal {
		return time.Time{}, time.Time{}, errors.New("local event time does not exist in timezone")
	}
	if !end.After(start) {
		return time.Time{}, time.Time{}, errors.New("endsAtLocal must be after startsAtLocal")
	}
	return start.UTC(), end.UTC(), nil
}
