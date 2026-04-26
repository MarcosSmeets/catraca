package qr

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

// Payload format (base64url, no padding):
//   <ticket_uuid_bytes:16> | <expires_unix:8> | <nonce:4> | <hmac_sha256:32>
// = 60 bytes raw → 80 chars base64url.
//
// The prefix "CATRACA-LIVE-" is added so legacy QR codes ("CATRACA-TK-...") can
// be discriminated at scan time without trying both verification paths.

const (
	livePrefix      = "CATRACA-LIVE-"
	clockSkew       = 30 * time.Second
	rawPayloadBytes = 16 + 8 + 4 + 32
)

var (
	ErrInvalidPayload = errors.New("invalid qr payload")
	ErrExpired        = errors.New("qr payload expired")
	ErrBadSignature   = errors.New("qr payload signature mismatch")
)

type HMACSigner struct {
	secret []byte
}

var _ service.QRSigner = (*HMACSigner)(nil)

func NewHMACSigner(secret string) *HMACSigner {
	return &HMACSigner{secret: []byte(secret)}
}

func (s *HMACSigner) IsConfigured() bool {
	return len(s.secret) >= 16
}

func (s *HMACSigner) Sign(ticketID uuid.UUID, expiresAt time.Time) (string, error) {
	if !s.IsConfigured() {
		return "", errors.New("qr signer not configured")
	}
	buf := make([]byte, 0, rawPayloadBytes-32)
	buf = append(buf, ticketID[:]...)
	exp := make([]byte, 8)
	binary.BigEndian.PutUint64(exp, uint64(expiresAt.Unix()))
	buf = append(buf, exp...)
	nonce := make([]byte, 4)
	if _, err := rand.Read(nonce); err != nil {
		return "", err
	}
	buf = append(buf, nonce...)

	mac := hmac.New(sha256.New, s.secret)
	mac.Write(buf)
	sig := mac.Sum(nil)

	full := append(buf, sig...)
	return livePrefix + base64.RawURLEncoding.EncodeToString(full), nil
}

func (s *HMACSigner) Verify(payload string) (uuid.UUID, error) {
	if !s.IsConfigured() {
		return uuid.Nil, errors.New("qr signer not configured")
	}
	if !strings.HasPrefix(payload, livePrefix) {
		return uuid.Nil, ErrInvalidPayload
	}
	raw, err := base64.RawURLEncoding.DecodeString(strings.TrimPrefix(payload, livePrefix))
	if err != nil || len(raw) != rawPayloadBytes {
		return uuid.Nil, ErrInvalidPayload
	}
	body := raw[:rawPayloadBytes-32]
	sig := raw[rawPayloadBytes-32:]

	mac := hmac.New(sha256.New, s.secret)
	mac.Write(body)
	expected := mac.Sum(nil)
	if !hmac.Equal(sig, expected) {
		return uuid.Nil, ErrBadSignature
	}

	var ticketID uuid.UUID
	copy(ticketID[:], body[:16])
	exp := int64(binary.BigEndian.Uint64(body[16:24]))
	if time.Now().After(time.Unix(exp, 0).Add(clockSkew)) {
		return uuid.Nil, ErrExpired
	}
	return ticketID, nil
}
