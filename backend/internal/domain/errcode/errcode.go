// Package errcode gives every user-visible error a stable, machine-readable
// code. The message text stays in English for logs and for API clients that do
// not localize; clients that do — the Catraca web app among them — translate
// the code instead, so reworded messages never change what a user reads.
//
// Codes are declared in codes.go. Adding an error means adding a code there and
// a translation on the client; the registry test asserts the two stay in step.
package errcode

import "errors"

// Code is a stable identifier for one error condition. It is part of the API
// contract: renaming one is a breaking change, rewording its message is not.
type Code string

// Generic codes cover failures that carry no actionable detail for the user.
// Clients render a single localized message per status.
const (
	CodeBadRequest   Code = "BAD_REQUEST"
	CodeUnauthorized Code = "UNAUTHORIZED"
	CodeForbidden    Code = "FORBIDDEN"
	CodeNotFound     Code = "NOT_FOUND"
	CodeConflict     Code = "CONFLICT"
	CodeInternal     Code = "INTERNAL"
)

// Error is a domain error carrying a stable code alongside its message.
// It satisfies `error`, so it can replace errors.New without changing any
// control flow, and package-level sentinels keep working with errors.Is.
type Error struct {
	Code Code
	Msg  string
	// Wrapped keeps the underlying cause available to errors.Is/As while the
	// code and message stay the ones the client sees.
	Wrapped error
}

func (e *Error) Error() string { return e.Msg }

func (e *Error) Unwrap() error { return e.Wrapped }

// New builds a coded error. It is a drop-in replacement for errors.New.
func New(code Code, msg string) *Error {
	return &Error{Code: code, Msg: msg}
}

// Wrap attaches a code to an existing error, preserving it for errors.Is/As.
func Wrap(code Code, msg string, err error) *Error {
	return &Error{Code: code, Msg: msg, Wrapped: err}
}

// Of returns the code carried by err, or the fallback when err is not coded.
// Handlers use this to answer with a code for every error, coded or not.
func Of(err error, fallback Code) Code {
	var coded *Error
	if errors.As(err, &coded) && coded.Code != "" {
		return coded.Code
	}
	return fallback
}

// GenericForStatus maps an HTTP status to the generic code used when no
// specific one applies.
func GenericForStatus(status int) Code {
	switch status {
	case 400, 422:
		return CodeBadRequest
	case 401:
		return CodeUnauthorized
	case 403:
		return CodeForbidden
	case 404:
		return CodeNotFound
	case 409:
		return CodeConflict
	default:
		return CodeInternal
	}
}
