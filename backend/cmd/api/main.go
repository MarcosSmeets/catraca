package main

import (
	"context"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/go-chi/httprate"
	"github.com/google/uuid"
	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
	"golang.org/x/sync/errgroup"

	"github.com/marcos-smeets/catraca/backend/internal/config"
	"github.com/marcos-smeets/catraca/backend/internal/domain/service"
	httphandler "github.com/marcos-smeets/catraca/backend/internal/handler/http"
	"github.com/marcos-smeets/catraca/backend/internal/handler/http/sse"
	authmw "github.com/marcos-smeets/catraca/backend/internal/handler/middleware"
	asaasinfra "github.com/marcos-smeets/catraca/backend/internal/infra/asaas"
	jwtinfra "github.com/marcos-smeets/catraca/backend/internal/infra/jwt"
	pginfra "github.com/marcos-smeets/catraca/backend/internal/infra/postgres"
	qrinfra "github.com/marcos-smeets/catraca/backend/internal/infra/qr"
	redisinfra "github.com/marcos-smeets/catraca/backend/internal/infra/redis"
	"github.com/marcos-smeets/catraca/backend/internal/infra/seed"
	userevents "github.com/marcos-smeets/catraca/backend/internal/usecase/event"
	orderuc "github.com/marcos-smeets/catraca/backend/internal/usecase/order"
	orguc "github.com/marcos-smeets/catraca/backend/internal/usecase/organization"
	profileuc "github.com/marcos-smeets/catraca/backend/internal/usecase/profile"
	resaleuc "github.com/marcos-smeets/catraca/backend/internal/usecase/resale"
	reservationuc "github.com/marcos-smeets/catraca/backend/internal/usecase/reservation"
	ticketuc "github.com/marcos-smeets/catraca/backend/internal/usecase/ticket"
	useruc "github.com/marcos-smeets/catraca/backend/internal/usecase/user"
	"github.com/marcos-smeets/catraca/backend/internal/worker"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatal().Err(err).Msg("failed to load config")
	}

	if cfg.AppEnv == "development" {
		log.Logger = log.Output(zerolog.ConsoleWriter{Out: os.Stderr})
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// --- Database ---
	pool, err := pginfra.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to database")
	}
	defer pool.Close()

	if err := pginfra.RunMigrations(cfg.DatabaseURL); err != nil {
		log.Fatal().Err(err).Msg("failed to run database migrations")
	}
	log.Info().Msg("database migrations up to date")

	// --- Redis ---
	redisClient, err := redisinfra.NewClient(cfg.RedisURL)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to redis")
	}
	defer redisClient.Close()

	// --- Repositories ---
	userRepo := pginfra.NewUserRepository(pool, cfg.PhoneEncryptionKey)
	userSessionRepo := pginfra.NewUserSessionRepository(pool)
	orgRepo := pginfra.NewOrganizationRepository(pool)
	organizerLeadRepo := pginfra.NewOrganizerLeadRepository(pool)
	eventRepo := pginfra.NewEventRepository(pool)
	seatRepo := pginfra.NewSeatRepository(pool)
	venueRepo := pginfra.NewVenueRepository(pool)
	sectionRepo := pginfra.NewSectionRepository(pool)
	reservationRepo := pginfra.NewReservationRepository(pool)
	orderRepo := pginfra.NewOrderRepository(pool)
	ticketRepo := pginfra.NewTicketRepository(pool)
	resaleListingRepo := pginfra.NewResaleListingRepository(pool)
	resaleHoldRepo := pginfra.NewResaleListingHoldRepository(pool)
	eventCancelRefundRepo := pginfra.NewEventCancellationRefundRepository(pool)
	paymentInboxRepo := pginfra.NewPaymentWebhookInboxRepository(pool)
	adminMetricsRepo := pginfra.NewAdminMetricsRepository(pool)
	financeRepo := pginfra.NewFinanceRepository(pool)
	payoutProfileRepo := pginfra.NewOrganizationPayoutProfileRepository(pool)
	orgSignupRepo := pginfra.NewOrganizationSignupRepository(pool, cfg.PhoneEncryptionKey)
	marketRepo := pginfra.NewMarketRepository(pool)
	paymentMethodRepo := pginfra.NewUserPaymentMethodRepository(pool)
	notificationPrefRepo := pginfra.NewUserNotificationPrefRepository(pool)
	favoriteSportRepo := pginfra.NewUserFavoriteSportRepository(pool)
	sportRepo := pginfra.NewSportRepository(pool)
	leagueRepo := pginfra.NewLeagueRepository(pool)
	teamRepo := pginfra.NewTeamRepository(pool)
	favoriteTeamRepo := pginfra.NewUserFavoriteTeamRepository(pool)

	// --- Seed demo data (idempotent) ---
	if cfg.AppSeed {
		log.Info().Msg("seeding demo data...")
		if err := seed.LoadDemoData(ctx, pool, seed.Repos{
			OrgRepo:   orgRepo,
			EventRepo: eventRepo,
			VenueRepo: venueRepo,
			SeatRepo:  seatRepo,
		}, seed.Options{Reset: false}); err != nil {
			log.Warn().Err(err).Msg("seed completed with warnings (data may already exist)")
		} else {
			log.Info().Msg("seed complete")
		}
	}

	// --- Infrastructure services ---
	tokenService := jwtinfra.NewTokenService(cfg.JWTSecret, cfg.JWTRefreshSecret)
	seatLocker := redisinfra.NewSeatLocker(redisClient)
	tokenStore := redisinfra.NewTokenStore(redisClient)
	qrSigner := qrinfra.NewHMACSigner(cfg.QRSecret)
	var paymentGateway service.PaymentGateway = asaasinfra.NewGateway(cfg.AsaasAPIKey, cfg.AsaasBaseURL, cfg.AsaasWebhookToken)
	paymentProviderRouter := service.NewPaymentProviderRouter(paymentGateway.IsConfigured(), false)
	marketCapabilities := service.NewMarketCapabilitiesService(marketRepo)

	// --- SSE Hub ---
	sseHub := sse.NewHub()

	// --- Use Cases ---
	registerUC := useruc.NewRegisterUseCase(userRepo, tokenService, userSessionRepo, cfg.CPFPepper)
	loginUC := useruc.NewLoginUseCase(userRepo, tokenService, userSessionRepo)
	refreshUC := useruc.NewRefreshUseCase(userRepo, tokenService, userSessionRepo)
	logoutUC := useruc.NewLogoutUseCase(tokenService, userSessionRepo)
	forgotPasswordUC := useruc.NewForgotPasswordUseCase(userRepo, tokenStore)
	resetPasswordUC := useruc.NewResetPasswordUseCase(userRepo, tokenStore)

	listEventsUC := userevents.NewListEventsUseCase(eventRepo)
	getEventUC := userevents.NewGetEventUseCase(eventRepo, orgRepo)
	listSeatsUC := userevents.NewListSeatsUseCase(getEventUC, seatRepo)
	cancelEventUC := userevents.NewCancelEventUseCase(eventRepo, orderRepo, ticketRepo, eventCancelRefundRepo)

	reserveSeatUC := reservationuc.NewReserveSeatUseCase(seatRepo, reservationRepo, eventRepo, seatLocker, marketCapabilities)
	releaseSeatUC := reservationuc.NewReleaseSeatUseCase(reservationRepo, seatRepo, seatLocker)

	createOrderUC := orderuc.NewCreateOrderUseCase(reservationRepo, seatRepo, eventRepo, orderRepo, marketCapabilities)
	createPaymentUC := orderuc.NewCreatePaymentUseCase(orderRepo, userRepo, paymentMethodRepo, paymentGateway, cfg.AsaasDueDateDays, marketCapabilities)
	regeneratePixUC := orderuc.NewRegeneratePixUseCase(orderRepo, userRepo, reservationRepo, paymentGateway, cfg.AsaasDueDateDays)
	confirmFreeOrderUC := orderuc.NewConfirmFreeOrderUseCase(orderRepo, reservationRepo, seatRepo, ticketRepo, sseSeatBroadcaster{hub: sseHub}, marketCapabilities)
	getOrderUC := orderuc.NewGetOrderUseCase(orderRepo)
	listOrdersUC := orderuc.NewListOrdersUseCase(orderRepo)

	listTicketsUC := ticketuc.NewListTicketsUseCase(ticketRepo)
	listTicketsPaginatedUC := ticketuc.NewListTicketsPaginatedUseCase(ticketRepo)
	getTicketUC := ticketuc.NewGetTicketUseCase(ticketRepo)
	scanTicketUC := ticketuc.NewScanTicketUseCase(ticketRepo, qrSigner)
	issueLiveQRUC := ticketuc.NewIssueLiveQRUseCase(ticketRepo, qrSigner)

	createResaleListingUC := resaleuc.NewCreateResaleListingUseCase(ticketRepo, eventRepo, seatRepo, resaleListingRepo)
	cancelResaleListingUC := resaleuc.NewCancelResaleListingUseCase(resaleListingRepo)
	listMyResalesUC := resaleuc.NewListMyResaleListingsUseCase(resaleListingRepo)
	listEventResalesUC := resaleuc.NewListEventResaleListingsUseCase(resaleListingRepo)
	listGlobalResalesUC := resaleuc.NewListGlobalResaleListingsUseCase(resaleListingRepo)
	quoteResaleUC := resaleuc.NewQuoteResaleUseCase(ticketRepo, resaleListingRepo)
	reserveResaleHoldUC := resaleuc.NewReserveResaleListingUseCase(resaleListingRepo, resaleHoldRepo)
	releaseResaleHoldUC := resaleuc.NewReleaseResaleListingHoldUseCase(resaleHoldRepo)
	createResaleCheckoutUC := resaleuc.NewCreateResaleCheckoutUseCase(orderRepo, resaleListingRepo, resaleHoldRepo)

	paymentMethodsUC := profileuc.NewPaymentMethodsUseCase(paymentMethodRepo)
	notificationsUC := profileuc.NewNotificationsUseCase(notificationPrefRepo)
	favoriteSportsUC := profileuc.NewFavoriteSportsUseCase(favoriteSportRepo)
	favoriteTeamsUC := profileuc.NewFavoriteTeamsUseCase(favoriteTeamRepo)

	// --- Workers ---
	asaasProcessor := worker.NewAsaasPaymentProcessor(orderRepo, reservationRepo, seatRepo, ticketRepo, resaleListingRepo, orgRepo, seatLocker, sseHub, paymentGateway)
	asaasInboxWorker := worker.NewAsaasInboxWorker(pool, paymentInboxRepo, paymentGateway, asaasProcessor)
	expiryWorker := worker.NewSeatExpiryWorker(redisClient, reservationRepo, seatRepo, orderRepo, resaleHoldRepo, sseHub)
	eventRefundWorker := worker.NewEventRefundWorker(eventCancelRefundRepo, orderRepo, paymentGateway, 15*time.Second)

	// --- Handlers ---
	authHandler := httphandler.NewAuthHandler(registerUC, loginUC, refreshUC, logoutUC, forgotPasswordUC, resetPasswordUC, userRepo, tokenService, sseHub, cfg.AuthCookieSecure)
	eventHandler := httphandler.NewEventHandler(listEventsUC, getEventUC, listSeatsUC, orgRepo, sectionRepo)
	sseHandler := httphandler.NewSSEHandler(sseHub, orgRepo, getEventUC)
	asaasWebhookHandler := httphandler.NewAsaasWebhookHandler(paymentInboxRepo)
	adminHandler := httphandler.NewAdminHandler(venueRepo, eventRepo, seatRepo, sectionRepo, orgRepo, userRepo, sportRepo, leagueRepo, cancelEventUC, payoutProfileRepo, marketCapabilities)
	adminMetricsHandler := httphandler.NewAdminMetricsHandler(adminMetricsRepo)
	adminFinanceHandler := httphandler.NewAdminFinanceHandler(financeRepo, orgRepo, paymentProviderRouter)
	marketHandler := httphandler.NewMarketHandler(marketRepo, marketCapabilities, eventRepo)
	orgSignupUC := orguc.NewSignupUseCase(orgSignupRepo, userRepo, tokenService, userSessionRepo, marketCapabilities, cfg.CPFPepper, cfg.PayoutDocumentPepper)
	orgSignupHandler := httphandler.NewOrganizationSignupHandler(orgSignupUC, cfg.AuthCookieSecure)
	adminOrganizationHandler := httphandler.NewAdminOrganizationHandler(orgRepo, payoutProfileRepo, marketCapabilities, cfg.PayoutDocumentPepper)

	var subscriptionUC *orguc.CreateSubscriptionUseCase
	if cfg.AsaasSubscriptionAmountCents > 0 {
		subscriptionUC = orguc.NewCreateSubscriptionUseCase(orgRepo, userRepo, paymentMethodRepo, paymentGateway, orguc.CreateSubscriptionConfig{
			Cycle:       cfg.AsaasSubscriptionCycle,
			AmountCents: cfg.AsaasSubscriptionAmountCents,
			DueDays:     7,
		})
	}
	adminOrganizationsHandler := httphandler.NewAdminOrganizationsHandler(
		orgRepo, userRepo, subscriptionUC,
		orguc.NewListMembersUseCase(userRepo),
		orguc.NewAddMemberUseCase(userRepo),
		orguc.NewRemoveMemberUseCase(userRepo),
	)
	organizerLeadHandler := httphandler.NewOrganizerLeadHandler(organizerLeadRepo)
	catalogHandler := httphandler.NewCatalogHandler(sportRepo, leagueRepo, teamRepo)
	adminTicketHandler := httphandler.NewAdminTicketHandler(scanTicketUC)
	liveQRHandler := httphandler.NewLiveQRHandler(issueLiveQRUC)
	resaleHandler := httphandler.NewResaleHandler(httphandler.ResaleHandlerDeps{
		CreateListing:      createResaleListingUC,
		CancelListing:      cancelResaleListingUC,
		ListMine:           listMyResalesUC,
		ListByEvent:        listEventResalesUC,
		ListGlobal:         listGlobalResalesUC,
		Quote:              quoteResaleUC,
		ReserveHold:        reserveResaleHoldUC,
		ReleaseHold:        releaseResaleHoldUC,
		CreateCheckout:     createResaleCheckoutUC,
		OrganizationRepo:   orgRepo,
		GetEventUC:         getEventUC,
		PaymentEnabled:     paymentGateway.IsConfigured(),
		MarketCapabilities: marketCapabilities,
		ListingRepository:  resaleListingRepo,
		TicketRepository:   ticketRepo,
		EventRepository:    eventRepo,
	})

	userHandler := httphandler.NewUserHandler(httphandler.UserDeps{
		UserRepo:               userRepo,
		OrganizationRepo:       orgRepo,
		SSEHub:                 sseHub,
		ReserveSeatUC:          reserveSeatUC,
		ReleaseSeatUC:          releaseSeatUC,
		CreateOrderUC:          createOrderUC,
		CreatePaymentUC:        createPaymentUC,
		RegeneratePixUC:        regeneratePixUC,
		ConfirmFreeOrderUC:     confirmFreeOrderUC,
		GetOrderUC:             getOrderUC,
		ListOrdersUC:           listOrdersUC,
		ListTicketsUC:          listTicketsUC,
		ListTicketsPaginatedUC: listTicketsPaginatedUC,
		GetTicketUC:            getTicketUC,
		PaymentEnabled:         paymentGateway.IsConfigured(),
	})

	profileHandler := httphandler.NewProfileHandler(httphandler.ProfileDeps{
		PaymentMethodsUC: paymentMethodsUC,
		NotificationsUC:  notificationsUC,
		FavoriteSportsUC: favoriteSportsUC,
		FavoriteTeamsUC:  favoriteTeamsUC,
	})

	// --- Router ---
	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Recoverer)
	r.Use(middleware.Timeout(30 * time.Second))
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   cfg.CORSAllowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "If-Match"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Health
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status":"ok"}`))
	})

	// Auth (public). Rate-limited per-IP to slow down credential stuffing
	// and abuse of password-reset emails. The limits are intentionally loose
	// enough to not bother humans on flaky networks.
	authLoginLimiter := httprate.LimitByIP(10, time.Minute)
	authResetLimiter := httprate.LimitByIP(5, time.Minute)
	r.Post("/auth/register", authHandler.Register)
	r.With(authLoginLimiter).Post("/auth/login", authHandler.Login)
	r.Post("/auth/refresh", authHandler.Refresh)
	r.Delete("/auth/logout", authHandler.Logout)
	r.With(authResetLimiter).Post("/auth/forgot-password", authHandler.ForgotPassword)
	r.With(authResetLimiter).Post("/auth/reset-password", authHandler.ResetPassword)

	r.With(authLoginLimiter).Post("/admin/auth/login", authHandler.AdminLogin)
	r.Post("/admin/auth/logout", authHandler.AdminLogout)

	r.Get("/resale-listings", resaleHandler.ListGlobalResaleListings)
	r.Get("/resale-listings/page", resaleHandler.ListGlobalResaleListingsPage)
	r.With(httprate.LimitByIP(5, 10*time.Minute)).Post("/leads/organizer", organizerLeadHandler.Create)
	r.With(httprate.LimitByIP(5, time.Hour)).Post("/organizations/signup", orgSignupHandler.Post)

	r.Route("/orgs/{slug}", func(r chi.Router) {
		r.Get("/events", eventHandler.ListByOrganization)
		r.Get("/events/{id}", eventHandler.GetByOrganization)
		r.Get("/events/{id}/resale-listings", resaleHandler.ListResaleListingsByEventForOrganization)
		r.Get("/events/{id}/seats", eventHandler.ListSeatsByOrganization)
		r.Get("/events/{id}/seats/stream", sseHandler.SeatStreamForOrganization)
	})

	r.Get("/catalog/sports", catalogHandler.ListSportsPublic)
	r.Get("/catalog/leagues", catalogHandler.ListLeaguesPublic)
	r.Get("/catalog/teams", catalogHandler.ListTeamsPublic)
	r.Get("/countries", marketHandler.ListCountries)
	r.Get("/markets", marketHandler.ListPublic)
	r.Get("/markets/{countryCode}/capabilities", marketHandler.GetPublic)
	r.Get("/capabilities", marketHandler.GetEventCapabilities)

	// Asaas webhook (token in `asaas-access-token` header). Asaas retries failed
	// deliveries; the rate limit is generous enough to absorb their retry storms
	// while still blocking abusive replay floods.
	r.With(httprate.LimitByIP(120, time.Minute)).
		Post("/webhooks/asaas", asaasWebhookHandler.Handle)

	// Dev-only: simulate payment success without Asaas. Gated by both empty Asaas key
	// AND non-production env to avoid accidental exposure in prod.
	if cfg.AsaasAPIKey == "" && cfg.AppEnv != "production" {
		r.Post("/dev/orders/{id}/pay", func(w http.ResponseWriter, r *http.Request) {
			idStr := chi.URLParam(r, "id")
			orderID, err := uuid.Parse(idStr)
			if err != nil {
				http.Error(w, `{"error":"invalid order id"}`, http.StatusBadRequest)
				return
			}
			order, err := orderRepo.GetByID(r.Context(), orderID)
			if err != nil {
				http.Error(w, `{"error":"order not found"}`, http.StatusNotFound)
				return
			}
			ev := &service.WebhookEvent{
				EventType: "PAYMENT_RECEIVED",
				PaymentID: order.GatewayPaymentID,
			}
			if err := asaasProcessor.Process(r.Context(), ev); err != nil {
				http.Error(w, `{"error":"simulated payment failed"}`, http.StatusInternalServerError)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			w.Write([]byte(`{"message":"payment simulated","orderId":"` + orderID.String() + `"}`))
		})
	}

	// Protected routes
	r.Group(func(r chi.Router) {
		r.Use(authmw.Auth(tokenService))

		// Opens the operator panel from an existing buyer-side session, so an
		// organizer never types the same password twice. See AuthHandler.AdminSession.
		r.Post("/admin/auth/session", authHandler.AdminSession)

		// Same onboarding as the public route, for someone who already has a
		// buyer account and decided to start organizing.
		r.Post("/me/organizations", orgSignupHandler.Post)

		r.Get("/me/profile", userHandler.GetProfile)
		r.Patch("/me/profile", userHandler.UpdateProfile)

		r.Get("/me/events", sseHandler.UserStream)

		r.Post("/reservations", userHandler.CreateReservation)
		r.Delete("/reservations/{id}", userHandler.DeleteReservation)

		// Order/payment creation is the most expensive write path (DB + Asaas
		// network call). Cap per-IP to deter scripted abuse without hindering
		// real users — checkout is at most a handful of attempts per minute.
		orderWriteLimiter := httprate.LimitByIP(30, time.Minute)
		r.With(orderWriteLimiter).Post("/orders", userHandler.CreateOrder)
		r.With(orderWriteLimiter).Post("/orders/{id}/payment", userHandler.CreatePayment)
		r.With(orderWriteLimiter).Post("/orders/{id}/payments/pix/regenerate", userHandler.RegeneratePixPayment)
		r.With(orderWriteLimiter).Post("/orders/{id}/confirm-free", userHandler.ConfirmFreeOrder)
		r.Get("/me/orders", userHandler.ListOrders)
		r.Get("/me/orders/{id}", userHandler.GetOrder)

		r.Post("/me/tickets/{id}/resale-listings", resaleHandler.PostTicketResaleListing)
		r.Get("/me/tickets/{id}/resale-quote", resaleHandler.GetResaleQuote)
		r.Delete("/me/resale-listings/{id}", resaleHandler.DeleteResaleListing)
		r.Get("/me/resale-listings", resaleHandler.ListMyResaleListings)
		r.Post("/me/resale-listings/{id}/hold", resaleHandler.PostResaleListingHold)
		r.Delete("/me/resale-listings/holds/{holdId}", resaleHandler.DeleteResaleListingHold)
		r.Post("/resale-listings/{id}/checkout-session", resaleHandler.PostResaleListingCheckout)

		r.Get("/me/tickets", userHandler.ListTickets)
		r.Get("/me/tickets/page", userHandler.ListTicketsPaginated)
		r.Get("/me/tickets/{id}", userHandler.GetTicket)
		r.Get("/me/tickets/{id}/qr/live", liveQRHandler.Stream)

		r.Get("/me/payment-methods", profileHandler.ListPaymentMethods)
		r.Post("/me/payment-methods", profileHandler.CreatePaymentMethod)
		r.Delete("/me/payment-methods/{id}", profileHandler.DeletePaymentMethod)
		r.Post("/me/payment-methods/{id}/primary", profileHandler.SetPrimaryPaymentMethod)

		r.Get("/me/notifications", profileHandler.ListNotificationPrefs)
		r.Put("/me/notifications/{group}", profileHandler.UpdateNotificationPref)

		r.Get("/me/favorite-sports", profileHandler.ListFavoriteSports)
		r.Put("/me/favorite-sports", profileHandler.UpdateFavoriteSports)

		r.Get("/me/favorite-teams", profileHandler.ListFavoriteTeams)
		r.Post("/me/favorite-teams/{teamId}", profileHandler.AddFavoriteTeam)
		r.Delete("/me/favorite-teams/{teamId}", profileHandler.RemoveFavoriteTeam)
	})

	r.Group(func(r chi.Router) {
		r.Use(authmw.Auth(tokenService))
		r.Use(authmw.RequireRole("admin", "organizer", "platform_admin"))

		r.Get("/admin/metrics", adminMetricsHandler.GetDashboard)
		r.Get("/admin/payment-account", adminFinanceHandler.GetPaymentAccount)
		r.Get("/admin/finance/summary", adminFinanceHandler.GetSummary)
		r.Get("/admin/finance/transactions", adminFinanceHandler.ListTransactions)
		r.Get("/admin/finance/payouts", adminFinanceHandler.ListPayouts)
		r.Get("/admin/platform/markets", marketHandler.ListAdmin)
		r.Post("/admin/platform/markets", marketHandler.CreateAdmin)
		r.Get("/admin/platform/markets/{countryCode}", marketHandler.GetAdmin)
		r.Put("/admin/platform/markets/{countryCode}", marketHandler.PutDraft)
		r.Post("/admin/platform/markets/{countryCode}/activate", marketHandler.Activate)
		r.Get("/admin/platform/markets/{countryCode}/revisions", marketHandler.ListRevisions)
		r.Get("/admin/organization", adminOrganizationHandler.Get)
		r.Patch("/admin/organization", adminOrganizationHandler.Patch)
		r.Get("/admin/organization/payout-profile", adminOrganizationHandler.GetPayoutProfile)
		r.Put("/admin/organization/payout-profile", adminOrganizationHandler.PutPayoutProfile)
		r.Get("/admin/organizations", adminOrganizationsHandler.List)
		r.Get("/admin/organizer-leads", organizerLeadHandler.List)
		r.Patch("/admin/organizer-leads/{id}", organizerLeadHandler.Patch)
		r.Post("/admin/organizations", adminOrganizationsHandler.Create)
		r.Patch("/admin/organizations/{id}", adminOrganizationsHandler.Patch)
		r.Post("/admin/organizations/{id}/billing/checkout", adminOrganizationsHandler.PostSubscriptionCheckout)
		r.Get("/admin/organizations/{id}/members", adminOrganizationsHandler.ListMembers)
		r.Post("/admin/organizations/{id}/members", adminOrganizationsHandler.PostMember)
		r.Delete("/admin/organizations/{id}/members/{userId}", adminOrganizationsHandler.DeleteMember)

		r.Get("/admin/venues", adminHandler.ListVenues)
		r.Get("/admin/venues/states", adminHandler.ListVenueStates)
		r.Post("/admin/venues", adminHandler.CreateVenue)

		r.Get("/admin/events", adminHandler.ListEvents)
		r.Post("/admin/events", adminHandler.CreateEvent)
		r.Get("/admin/events/{id}", adminHandler.GetEvent)
		r.Get("/admin/events/{id}/seats", adminHandler.ListEventSeats)
		r.Patch("/admin/events/{id}", adminHandler.UpdateEvent)
		r.Post("/admin/events/{id}/publish", adminHandler.PublishEvent)
		r.Post("/admin/events/{id}/cancel", adminHandler.CancelEvent)

		r.Get("/admin/events/{id}/sections", adminHandler.ListSections)
		r.Post("/admin/events/{id}/sections", adminHandler.CreateSection)

		r.Post("/admin/events/{id}/seats/batch", adminHandler.BatchCreateSeats)

		r.Get("/admin/catalog/sports", catalogHandler.AdminListSports)
		r.Post("/admin/catalog/sports", catalogHandler.AdminCreateSport)
		r.Patch("/admin/catalog/sports/{id}", catalogHandler.AdminPatchSport)
		r.Get("/admin/catalog/leagues", catalogHandler.AdminListLeagues)
		r.Post("/admin/catalog/leagues", catalogHandler.AdminCreateLeague)
		r.Patch("/admin/catalog/leagues/{id}", catalogHandler.AdminPatchLeague)

		r.Get("/admin/catalog/teams", catalogHandler.AdminListTeams)
		r.Post("/admin/catalog/teams", catalogHandler.AdminCreateTeam)
		r.Patch("/admin/catalog/teams/{id}", catalogHandler.AdminPatchTeam)
	})

	r.Group(func(r chi.Router) {
		r.Use(authmw.Auth(tokenService))
		r.Use(authmw.RequireRole("admin", "organizer", "staff"))

		r.Post("/admin/tickets/scan", adminTicketHandler.ScanTicket)
	})

	srv := &http.Server{
		Addr:         cfg.Addr(),
		Handler:      r,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	g, gCtx := errgroup.WithContext(ctx)

	g.Go(func() error { return asaasInboxWorker.Run(gCtx) })
	g.Go(func() error { return expiryWorker.Run(gCtx) })
	g.Go(func() error { return expiryWorker.RunSweeper(gCtx, time.Minute) })
	g.Go(func() error { return eventRefundWorker.Run(gCtx) })

	g.Go(func() error {
		log.Info().Str("addr", cfg.Addr()).Msg("server starting")
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			return err
		}
		return nil
	})

	g.Go(func() error {
		<-gCtx.Done()
		log.Info().Msg("shutting down gracefully...")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(shutdownCtx)
	})

	if err := g.Wait(); err != nil && err != http.ErrServerClosed {
		log.Error().Err(err).Msg("server exited with error")
	}
	log.Info().Msg("server stopped")
}

// sseSeatBroadcaster adapts *sse.Hub to the orderuc.SeatBroadcaster port so
// the use case stays free of handler/http imports.
type sseSeatBroadcaster struct{ hub *sse.Hub }

func (b sseSeatBroadcaster) BroadcastSeatUpdate(eventID, seatID uuid.UUID, status string) {
	if b.hub == nil {
		return
	}
	b.hub.Broadcast(eventID, sse.SeatUpdateEvent{
		Type:    "seat_update",
		SeatID:  seatID.String(),
		Status:  status,
		EventID: eventID.String(),
	})
}
