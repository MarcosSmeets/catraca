package repository

import "errors"

var (
	ErrNotFound = errors.New("not found")
	ErrConflict = errors.New("conflict")
	// ErrDuplicateEmail is the email unique index losing a race — reported
	// separately because it is the one conflict a person can act on.
	ErrDuplicateEmail = errors.New("email already registered")
)
