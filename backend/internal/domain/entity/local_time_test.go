package entity

import "testing"

func TestParseEventLocalTimesJohannesburg(t *testing.T) {
	start, end, err := ParseEventLocalTimes("2026-11-14T19:00", "2026-11-14T22:00", "Africa/Johannesburg")
	if err != nil { t.Fatal(err) }
	if got := start.Format("2006-01-02T15:04Z"); got != "2026-11-14T17:00Z" { t.Fatalf("start = %s", got) }
	if got := end.Format("2006-01-02T15:04Z"); got != "2026-11-14T20:00Z" { t.Fatalf("end = %s", got) }
}

func TestParseEventLocalTimesValidation(t *testing.T) {
	for _, tc := range []struct{ name, start, end, zone string }{
		{"invalid zone", "2026-01-01T10:00", "2026-01-01T11:00", "Mars/Olympus"},
		{"reversed", "2026-01-01T11:00", "2026-01-01T10:00", "UTC"},
		{"nonexistent DST", "2026-03-08T02:30", "2026-03-08T04:00", "America/New_York"},
	} {
		t.Run(tc.name, func(t *testing.T) { if _, _, err := ParseEventLocalTimes(tc.start, tc.end, tc.zone); err == nil { t.Fatal("expected error") } })
	}
}
