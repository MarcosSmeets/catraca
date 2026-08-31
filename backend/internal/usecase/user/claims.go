package user

import (
	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
)

func tokenClaimsFromUser(u *entity.User) service.TokenClaims {
	return service.ClaimsFromUser(u)
}
