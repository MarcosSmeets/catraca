package main

import (
	"context"
	"flag"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"

	"github.com/marcos-smeets/catraca/backend/internal/config"
	pginfra "github.com/marcos-smeets/catraca/backend/internal/infra/postgres"
	"github.com/marcos-smeets/catraca/backend/internal/infra/seed"
)

func main() {
	resetFlag := flag.Bool("reset", false, "wipe existing demo events before seeding (also enabled via SEED_RESET=true)")
	flag.Parse()

	reset := *resetFlag
	if v := strings.ToLower(strings.TrimSpace(os.Getenv("SEED_RESET"))); v == "1" || v == "true" || v == "yes" {
		reset = true
	}

	cfg, err := config.Load()
	if err != nil {
		log.Fatal().Err(err).Msg("failed to load config")
	}

	if cfg.AppEnv == "development" {
		log.Logger = log.Output(zerolog.ConsoleWriter{Out: os.Stderr})
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := pginfra.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to database")
	}
	defer pool.Close()

	repos := seed.Repos{
		OrgRepo:   pginfra.NewOrganizationRepository(pool),
		EventRepo: pginfra.NewEventRepository(pool),
		VenueRepo: pginfra.NewVenueRepository(pool),
		SeatRepo:  pginfra.NewSeatRepository(pool),
	}

	log.Info().Bool("reset", reset).Msg("loading demo data...")
	if err := seed.LoadDemoData(ctx, pool, repos, seed.Options{Reset: reset}); err != nil {
		log.Fatal().Err(err).Msg("seed failed")
	}
	log.Info().Msg("demo data loaded successfully")
}
