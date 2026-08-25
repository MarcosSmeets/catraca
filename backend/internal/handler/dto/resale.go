package dto

type CreateResaleListingRequest struct {
	PriceCents int64 `json:"priceCents"`
}

type ResaleListingResponse struct {
	ID         string `json:"id"`
	TicketID   string `json:"ticketId"`
	PriceCents int64  `json:"priceCents"`
	Status     string `json:"status"`
	CreatedAt  string `json:"createdAt"`
	Section    string `json:"section,omitempty"`
	Row        string `json:"row,omitempty"`
	Number     string `json:"number,omitempty"`
}

type ResaleMarketplaceListingResponse struct {
	ID               string `json:"id"`
	TicketID         string `json:"ticketId"`
	PriceCents       int64  `json:"priceCents"`
	Status           string `json:"status"`
	CreatedAt        string `json:"createdAt"`
	OrganizationSlug string `json:"organizationSlug"`
	EventID          string `json:"eventId"`
	HomeTeam         string `json:"homeTeam"`
	AwayTeam         string `json:"awayTeam"`
	EventStartsAt    string `json:"eventStartsAt"`
	Section          string `json:"section,omitempty"`
	Row              string `json:"row,omitempty"`
	Number           string `json:"number,omitempty"`
}

type ResaleMarketplacePageResponse struct {
	Items    []ResaleMarketplaceListingResponse `json:"items"`
	Total    int64                              `json:"total"`
	Page     int                                `json:"page"`
	PageSize int                                `json:"pageSize"`
}
type ResaleQuoteResponse struct {
	TicketID           string `json:"ticketId"`
	Eligible           bool   `json:"eligible"`
	Reason             string `json:"reason,omitempty"`
	OriginalPriceCents int64  `json:"originalPriceCents"`
	MaxPriceCents      int64  `json:"maxPriceCents"`
	PriceCents         *int64 `json:"priceCents,omitempty"`
	FeeCents           *int64 `json:"feeCents,omitempty"`
	SellerNetCents     *int64 `json:"sellerNetCents,omitempty"`
	HasActiveListing   bool   `json:"hasActiveListing"`
}

type ResaleHoldResponse struct {
	HoldID    string `json:"holdId"`
	ExpiresAt string `json:"expiresAt"`
}

type ResaleCheckoutRequest struct {
	HoldID            string `json:"holdId"`
	BuyerName         string `json:"buyerName"`
	BuyerEmail        string `json:"buyerEmail"`
	BuyerCpf          string `json:"buyerCpf"`
	BuyerPhone        string `json:"buyerPhone"`
	BuyerCep          string `json:"buyerCep"`
	BuyerStreet       string `json:"buyerStreet"`
	BuyerNeighborhood string `json:"buyerNeighborhood"`
	BuyerCity         string `json:"buyerCity"`
	BuyerState        string `json:"buyerState"`
}

type ResaleCheckoutResponse struct {
	OrderID    string `json:"orderId"`
	TotalCents int64  `json:"totalCents"`
}
