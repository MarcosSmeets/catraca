package service

import (
	"time"

	"github.com/google/uuid"
)

// QRSigner mints time-bounded, tamper-evident payloads for ticket QR codes so
// that screenshots cannot be replayed past the rotation window.
type QRSigner interface {
	// Sign returns a payload string to encode in the QR. The payload expires at
	// `expiresAt`; a permissive scanner clock-skew window is accepted server-side.
	Sign(ticketID uuid.UUID, expiresAt time.Time) (string, error)
	// Verify checks the payload's signature and freshness. On success it returns
	// the embedded ticket id. Returns an error for any of: bad format, bad
	// signature, expired payload.
	Verify(payload string) (uuid.UUID, error)
	// IsConfigured reports whether the signer has a usable key. Callers can
	// degrade to the legacy static QR when this returns false.
	IsConfigured() bool
}
