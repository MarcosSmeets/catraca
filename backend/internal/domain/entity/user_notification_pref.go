package entity

import (
	"errors"
	"time"

	"github.com/google/uuid"
)

type NotificationGroup string

const (
	NotificationGroupTeams     NotificationGroup = "teams"
	NotificationGroupPrice     NotificationGroup = "price"
	NotificationGroupReminders NotificationGroup = "reminders"
	NotificationGroupPromos    NotificationGroup = "promos"
)

var ErrInvalidNotificationGroup = errors.New("invalid notification group")

func ParseNotificationGroup(s string) (NotificationGroup, error) {
	switch NotificationGroup(s) {
	case NotificationGroupTeams, NotificationGroupPrice, NotificationGroupReminders, NotificationGroupPromos:
		return NotificationGroup(s), nil
	}
	return "", ErrInvalidNotificationGroup
}

// AllNotificationGroups returns all known groups in stable order.
func AllNotificationGroups() []NotificationGroup {
	return []NotificationGroup{
		NotificationGroupTeams,
		NotificationGroupPrice,
		NotificationGroupReminders,
		NotificationGroupPromos,
	}
}

type UserNotificationPref struct {
	UserID       uuid.UUID
	Group        NotificationGroup
	ChannelEmail bool
	ChannelPush  bool
	ChannelSMS   bool
	UpdatedAt    time.Time
}

// DefaultNotificationPref returns the default preference for a group.
// Matches the redesign: reminders default to push+sms; promos default off.
func DefaultNotificationPref(userID uuid.UUID, g NotificationGroup) UserNotificationPref {
	p := UserNotificationPref{
		UserID:       userID,
		Group:        g,
		ChannelEmail: true,
		ChannelPush:  true,
		ChannelSMS:   false,
	}
	switch g {
	case NotificationGroupReminders:
		p.ChannelEmail = false
		p.ChannelPush = true
		p.ChannelSMS = true
	case NotificationGroupPromos:
		p.ChannelEmail = false
		p.ChannelPush = false
		p.ChannelSMS = false
	}
	return p
}
