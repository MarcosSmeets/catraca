package dto

// ----- Payment methods -----

type PaymentMethodResponse struct {
	ID        string `json:"id"`
	Brand     string `json:"brand"`
	Last4     string `json:"last4"`
	ExpMonth  int    `json:"expMonth"`
	ExpYear   int    `json:"expYear"`
	IsPrimary bool   `json:"isPrimary"`
	CreatedAt string `json:"createdAt"`
}

type CreatePaymentMethodRequest struct {
	Brand     string `json:"brand"`
	Last4     string `json:"last4"`
	ExpMonth  int    `json:"expMonth"`
	ExpYear   int    `json:"expYear"`
	IsPrimary bool   `json:"isPrimary"`
}

// ----- Notification preferences -----

type NotificationPrefResponse struct {
	Group        string `json:"group"`
	ChannelEmail bool   `json:"email"`
	ChannelPush  bool   `json:"push"`
	ChannelSMS   bool   `json:"sms"`
}

type UpdateNotificationPrefRequest struct {
	ChannelEmail bool `json:"email"`
	ChannelPush  bool `json:"push"`
	ChannelSMS   bool `json:"sms"`
}

// ----- Favorite sports -----

type FavoriteSportsResponse struct {
	Sports []string `json:"sports"`
}

type UpdateFavoriteSportsRequest struct {
	Sports []string `json:"sports"`
}
