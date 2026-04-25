package profile_test

import (
	"context"
	"errors"
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/marcos-smeets/catraca/backend/internal/domain/entity"
	"github.com/marcos-smeets/catraca/backend/internal/usecase/profile"
	"github.com/marcos-smeets/catraca/backend/test/mock"
)

func TestPaymentMethods_FirstCardIsAlwaysPrimary(t *testing.T) {
	repo := mock.NewUserPaymentMethodRepository()
	uc := profile.NewPaymentMethodsUseCase(repo)
	userID := uuid.New()

	m, err := uc.Create(context.Background(), profile.CreatePaymentMethodInput{
		UserID:   userID,
		Brand:    "Visa",
		Last4:    "4242",
		ExpMonth: 8,
		ExpYear:  2028,
	})
	require.NoError(t, err)
	assert.True(t, m.IsPrimary)
}

func TestPaymentMethods_SetPrimarySwitches(t *testing.T) {
	repo := mock.NewUserPaymentMethodRepository()
	uc := profile.NewPaymentMethodsUseCase(repo)
	userID := uuid.New()

	a, err := uc.Create(context.Background(), profile.CreatePaymentMethodInput{
		UserID: userID, Brand: "Visa", Last4: "4242", ExpMonth: 8, ExpYear: 2028,
	})
	require.NoError(t, err)
	b, err := uc.Create(context.Background(), profile.CreatePaymentMethodInput{
		UserID: userID, Brand: "Mastercard", Last4: "1847", ExpMonth: 2, ExpYear: 2027,
	})
	require.NoError(t, err)
	assert.True(t, a.IsPrimary)
	assert.False(t, b.IsPrimary)

	require.NoError(t, uc.SetPrimary(context.Background(), b.ID, userID))
	list, err := uc.List(context.Background(), userID)
	require.NoError(t, err)

	gotPrimary := make(map[uuid.UUID]bool)
	for _, m := range list {
		gotPrimary[m.ID] = m.IsPrimary
	}
	assert.False(t, gotPrimary[a.ID])
	assert.True(t, gotPrimary[b.ID])
}

func TestPaymentMethods_LimitEnforced(t *testing.T) {
	repo := mock.NewUserPaymentMethodRepository()
	uc := profile.NewPaymentMethodsUseCase(repo)
	userID := uuid.New()
	for i := 0; i < profile.MaxPaymentMethodsPerUser; i++ {
		_, err := uc.Create(context.Background(), profile.CreatePaymentMethodInput{
			UserID: userID, Brand: "Visa", Last4: "4242", ExpMonth: 8, ExpYear: 2028,
		})
		require.NoError(t, err)
	}
	_, err := uc.Create(context.Background(), profile.CreatePaymentMethodInput{
		UserID: userID, Brand: "Visa", Last4: "0000", ExpMonth: 1, ExpYear: 2028,
	})
	assert.ErrorIs(t, err, profile.ErrPaymentMethodLimit)
}

func TestNotifications_DefaultsWhenEmpty(t *testing.T) {
	repo := mock.NewUserNotificationPrefRepository()
	uc := profile.NewNotificationsUseCase(repo)
	userID := uuid.New()

	prefs, err := uc.List(context.Background(), userID)
	require.NoError(t, err)
	assert.Len(t, prefs, 4)

	byGroup := make(map[entity.NotificationGroup]entity.UserNotificationPref)
	for _, p := range prefs {
		byGroup[p.Group] = p
	}
	// Promos default fully off.
	promo := byGroup[entity.NotificationGroupPromos]
	assert.False(t, promo.ChannelEmail)
	assert.False(t, promo.ChannelPush)
	assert.False(t, promo.ChannelSMS)
	// Reminders default to push + SMS only.
	rem := byGroup[entity.NotificationGroupReminders]
	assert.False(t, rem.ChannelEmail)
	assert.True(t, rem.ChannelPush)
	assert.True(t, rem.ChannelSMS)
}

func TestNotifications_UpdatePersists(t *testing.T) {
	repo := mock.NewUserNotificationPrefRepository()
	uc := profile.NewNotificationsUseCase(repo)
	userID := uuid.New()

	_, err := uc.Update(context.Background(), profile.UpdateNotificationInput{
		UserID:       userID,
		Group:        entity.NotificationGroupTeams,
		ChannelEmail: false,
		ChannelPush:  true,
		ChannelSMS:   true,
	})
	require.NoError(t, err)

	prefs, err := uc.List(context.Background(), userID)
	require.NoError(t, err)
	for _, p := range prefs {
		if p.Group == entity.NotificationGroupTeams {
			assert.False(t, p.ChannelEmail)
			assert.True(t, p.ChannelPush)
			assert.True(t, p.ChannelSMS)
			return
		}
	}
	t.Fatal("teams pref not present after update")
}

func TestFavoriteSports_ReplaceDeduplicates(t *testing.T) {
	repo := mock.NewUserFavoriteSportRepository()
	uc := profile.NewFavoriteSportsUseCase(repo)
	userID := uuid.New()

	require.NoError(t, uc.Replace(context.Background(), userID, []entity.FavoriteSport{
		entity.FavoriteSport("futebol"),
		entity.FavoriteSport("futebol"),
		entity.FavoriteSport("basquete"),
	}))
	out, err := uc.List(context.Background(), userID)
	require.NoError(t, err)
	assert.Equal(t, []entity.FavoriteSport{entity.FavoriteSport("futebol"), entity.FavoriteSport("basquete")}, out)
}

func TestPaymentMethod_InvalidLast4(t *testing.T) {
	_, err := entity.NewUserPaymentMethod(uuid.New(), "Visa", "12", 1, 2028, false)
	assert.True(t, errors.Is(err, entity.ErrInvalidCardLast4))
	_, err = entity.NewUserPaymentMethod(uuid.New(), "Visa", "abcd", 1, 2028, false)
	assert.True(t, errors.Is(err, entity.ErrInvalidCardLast4))
}
