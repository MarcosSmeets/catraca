package resale

import "testing"

func TestApplicationFeeCents(t *testing.T) {
	for _, tc := range []struct{ price, want int64 }{{0, 0}, {100, 50}, {1000, 50}, {2000, 100}, {1, 1}} {
		if got := ApplicationFeeCents(tc.price); got != tc.want {
			t.Fatalf("price %d: got %d want %d", tc.price, got, tc.want)
		}
	}
}
