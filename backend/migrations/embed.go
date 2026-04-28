// Package migrations bundles every SQL file in this directory into the API
// binary via embed.FS so the runner in internal/infra/postgres can apply
// them at startup without depending on the filesystem layout of the deploy
// target.
package migrations

import "embed"

//go:embed *.sql
var FS embed.FS
