package qr_test

import (
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/infra/qr"
)

const testSecret = "this-is-a-test-secret-with-enough-length"

func TestSign_RoundTrip(t *testing.T) {
	s := qr.NewHMACSigner(testSecret)
	id := uuid.New()
	payload, err := s.Sign(id, time.Now().Add(30*time.Second))
	require.NoError(t, err)
	assert.True(t, strings.HasPrefix(payload, "CATRACA-LIVE-"))

	parsed, err := s.Verify(payload)
	require.NoError(t, err)
	assert.Equal(t, id, parsed)
}

func TestVerify_Expired(t *testing.T) {
	s := qr.NewHMACSigner(testSecret)
	payload, err := s.Sign(uuid.New(), time.Now().Add(-2*time.Minute))
	require.NoError(t, err)
	_, err = s.Verify(payload)
	assert.ErrorIs(t, err, qr.ErrExpired)
}

func TestVerify_TamperedSignature(t *testing.T) {
	s := qr.NewHMACSigner(testSecret)
	payload, err := s.Sign(uuid.New(), time.Now().Add(30*time.Second))
	require.NoError(t, err)
	// Flip a character in the body.
	tampered := payload[:len("CATRACA-LIVE-")+1] + flipByte(string(payload[len("CATRACA-LIVE-")+1])) + payload[len("CATRACA-LIVE-")+2:]
	_, err = s.Verify(tampered)
	assert.Error(t, err)
}

func TestVerify_DifferentSecret(t *testing.T) {
	signer := qr.NewHMACSigner(testSecret)
	verifier := qr.NewHMACSigner("different-secret-with-enough-length-")
	payload, err := signer.Sign(uuid.New(), time.Now().Add(30*time.Second))
	require.NoError(t, err)
	_, err = verifier.Verify(payload)
	assert.ErrorIs(t, err, qr.ErrBadSignature)
}

func TestVerify_LegacyPrefixRejected(t *testing.T) {
	s := qr.NewHMACSigner(testSecret)
	_, err := s.Verify("CATRACA-TK-abcdef12")
	assert.ErrorIs(t, err, qr.ErrInvalidPayload)
}

func TestSign_NotConfigured(t *testing.T) {
	s := qr.NewHMACSigner("")
	_, err := s.Sign(uuid.New(), time.Now().Add(30*time.Second))
	assert.Error(t, err)
}

func flipByte(s string) string {
	if s == "A" {
		return "B"
	}
	return "A"
}
