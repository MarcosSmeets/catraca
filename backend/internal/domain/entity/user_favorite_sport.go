package entity

import (
	"errors"
	"regexp"
	"strings"
)

type FavoriteSport string

var ErrInvalidFavoriteSport = errors.New("invalid favorite sport")

var favoriteSportSlugRegex = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

// ParseFavoriteSport accepts any catalog-style slug (lowercase letters, digits,
// dashes). Membership in the active sports catalog is enforced upstream by the
// admin endpoints that manage the catalog itself.
func ParseFavoriteSport(s string) (FavoriteSport, error) {
	v := strings.ToLower(strings.TrimSpace(s))
	if !favoriteSportSlugRegex.MatchString(v) {
		return "", ErrInvalidFavoriteSport
	}
	return FavoriteSport(v), nil
}
