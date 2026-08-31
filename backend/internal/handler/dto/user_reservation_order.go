package dto

type ReservationResponse struct {
	ID        string `json:"id"`
	SeatID    string `json:"seatId"`
	UserID    string `json:"userId"`
	ExpiresAt string `json:"expiresAt"`
	Status    string `json:"status"`
}

type CreateReservationRequest struct {
	OrgSlug string   `json:"orgSlug"`
	EventID string   `json:"eventId"`
	SeatIDs []string `json:"seatIds"`
}

type CreateReservationResponse struct {
	Reservations []ReservationResponse `json:"reservations"`
	ExpiresAt    string                `json:"expiresAt"`
}

type OrderResponse struct {
	ID             string   `json:"id"`
	TotalCents     int64    `json:"totalCents"`
	Status         string   `json:"status"`
	CreatedAt      string   `json:"createdAt"`
	ReservationIDs []string `json:"reservationIds"`
}

type CreateOrderRequest struct {
	OrgSlug           string   `json:"orgSlug"`
	ReservationIDs    []string `json:"reservationIds"`
	BuyerName         string   `json:"buyerName"`
	BuyerEmail        string   `json:"buyerEmail"`
	BuyerCPF          string   `json:"buyerCpf"`
	BuyerCountryCode  string   `json:"buyerCountryCode"`
	BuyerDocumentType string   `json:"buyerDocumentType"`
	BuyerPhone        string   `json:"buyerPhone"`
	BuyerCEP          string   `json:"buyerCep"`
	BuyerStreet       string   `json:"buyerStreet"`
	BuyerNeighborhood string   `json:"buyerNeighborhood"`
	BuyerCity         string   `json:"buyerCity"`
	BuyerState        string   `json:"buyerState"`
}

// CreateOrderResponse is returned after creating an order. The order is
// always created in PENDING state. Paid orders proceed via POST
// /orders/{id}/payment; free orders (totalCents == 0) proceed via POST
// /orders/{id}/confirm-free.
type CreateOrderResponse struct {
	OrderID           string `json:"orderId"`
	TotalCents        int64  `json:"totalCents"`
	TotalMinor        int64  `json:"totalMinor"`
	Currency          string `json:"currency"`
	CurrencyMinorUnit int16  `json:"currencyMinorUnit"`
	Status            string `json:"status"`
	PaymentEnabled    bool   `json:"paymentEnabled"`
}

// ConfirmFreeOrderResponse is returned by POST /orders/{id}/confirm-free
// after a zero-cost order is fulfilled inline (no gateway call).
type ConfirmFreeOrderResponse struct {
	OrderID string `json:"orderId"`
	Status  string `json:"status"`
}

// CreatePaymentCardDTO is the optional credit-card data the frontend sends when method=CREDIT_CARD.
type CreatePaymentCardDTO struct {
	HolderName  string `json:"holderName"`
	Number      string `json:"number"`
	ExpiryMonth string `json:"expiryMonth"`
	ExpiryYear  string `json:"expiryYear"`
	CCV         string `json:"ccv"`
}

// CreatePaymentRequest is the body for POST /orders/{id}/payment.
type CreatePaymentRequest struct {
	Method       string                `json:"method"` // PIX | CREDIT_CARD
	Installments int                   `json:"installments,omitempty"`
	SavedCardID  string                `json:"savedCardId,omitempty"`
	Card         *CreatePaymentCardDTO `json:"card,omitempty"`
}

// CreatePaymentResponse is the body returned by POST /orders/{id}/payment.
type CreatePaymentResponse struct {
	PaymentID         string `json:"paymentId"`
	Status            string `json:"status"`
	Method            string `json:"method"`
	AmountCents       int64  `json:"amountCents"`
	PixEncodedImage   string `json:"pixEncodedImage,omitempty"`
	PixPayload        string `json:"pixPayload,omitempty"`
	PixExpirationDate string `json:"pixExpirationDate,omitempty"`
	CardBrand         string `json:"cardBrand,omitempty"`
	CardLast4         string `json:"cardLast4,omitempty"`
}

type TicketEventInfo struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Format    string `json:"format"`
	HomeTeam  string `json:"homeTeam"`
	AwayTeam  string `json:"awayTeam"`
	League    string `json:"league"`
	Sport     string `json:"sport"`
	StartsAt  string `json:"startsAt"`
	ImageURL  string `json:"imageUrl"`
	VenueName string `json:"venueName"`
	VenueCity string `json:"venueCity"`
}

type TicketSeatInfo struct {
	ID         string `json:"id"`
	Section    string `json:"section"`
	Row        string `json:"row"`
	Number     string `json:"number"`
	PriceCents int64  `json:"priceCents"`
}

type TicketResponse struct {
	ID          string           `json:"id"`
	OrderID     string           `json:"orderId"`
	EventID     string           `json:"eventId"`
	SeatID      string           `json:"seatId"`
	QRCode      string           `json:"qrCode"`
	Status      string           `json:"status"`
	PurchasedAt string           `json:"purchasedAt"`
	Event       *TicketEventInfo `json:"event,omitempty"`
	Seat        *TicketSeatInfo  `json:"seat,omitempty"`
}

type TicketListResponse struct {
	Tickets []TicketResponse `json:"tickets"`
	Total   int64            `json:"total"`
	Page    int              `json:"page"`
	Limit   int              `json:"limit"`
}

type UpdateProfileRequest struct {
	Name  string `json:"name"`
	Email string `json:"email"`
	Phone string `json:"phone"`
}

type ProfileResponse struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Role      string `json:"role"`
	CreatedAt string `json:"createdAt"`
}

type ForgotPasswordRequest struct {
	Email string `json:"email"`
}

type ResetPasswordRequest struct {
	Token    string `json:"token"`
	Password string `json:"password"`
}

type ScanTicketRequest struct {
	QRCode string `json:"qr_code"`
	// EventID scopes the scan to one fixture. Optional: an empty value keeps the
	// previous unscoped behaviour for older clients.
	EventID string `json:"event_id"`
}

type ScanTicketResponse struct {
	ID          string           `json:"id"`
	QRCode      string           `json:"qrCode"`
	Status      string           `json:"status"`
	UsedAt      *string          `json:"usedAt,omitempty"`
	PurchasedAt string           `json:"purchasedAt"`
	Event       *TicketEventInfo `json:"event,omitempty"`
	Seat        *TicketSeatInfo  `json:"seat,omitempty"`
}
