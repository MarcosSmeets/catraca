package entity

import "errors"

type FavoriteSport string

const (
	FavoriteSportFutebol  FavoriteSport = "futebol"
	FavoriteSportBasquete FavoriteSport = "basquete"
	FavoriteSportVolei    FavoriteSport = "volei"
	FavoriteSportFutsal   FavoriteSport = "futsal"
)

var ErrInvalidFavoriteSport = errors.New("invalid favorite sport")

func ParseFavoriteSport(s string) (FavoriteSport, error) {
	switch FavoriteSport(s) {
	case FavoriteSportFutebol, FavoriteSportBasquete, FavoriteSportVolei, FavoriteSportFutsal:
		return FavoriteSport(s), nil
	}
	return "", ErrInvalidFavoriteSport
}
