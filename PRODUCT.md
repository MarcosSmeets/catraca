# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Catraca serves two primary audiences equally:

- Brazilian sports fans who need to discover events, buy tickets, manage their tickets, and enter venues.
- Sports organizers who need to publish events, sell and manage tickets, and operate event access.

## Product Purpose

Catraca makes Brazilian sports tickets easier to discover, buy, safely resell, and use through one marketplace. The product is resale-first while preserving primary ticket sales. Success means fans can recover value from plans that change, other fans can buy verified tickets, and organizers—including smaller teams and sports—can offer professional online ticketing without building their own platform.

## Positioning

Brazilian sports ticket sales are fragmented: fans often have to find the correct team website, use a poor purchasing experience, or buy at the stadium, while many teams outside the largest clubs and sports have no online ticketing site at all. Catraca brings those events and organizers into one marketplace, making them discoverable and purchasable in a consistent experience.

## Operating Context

Fans discover upcoming sports events, select seats or ticket sections, complete checkout, receive digital tickets, and present QR codes for venue entry. They can also manage orders, transfers, refunds, and ticket resale through the platform.

Organizers manage their organizations, venues, event catalog, ticket inventory, sales, and gate operations. Event staff scan tickets at entry. The product supports both public marketplace discovery and organizer-specific event listings.

## Capabilities and Constraints

- Event discovery across multiple sports, teams, leagues, venues, and organizers.
- Online ticket checkout and digital QR-code entry.
- Seat and section inventory with reservation handling.
- Ticket transfer, refund, and platform-managed resale flows.
- Resale is limited to tickets issued by Catraca, with a price ceiling of 150% of face value.
- Primary ticket sales charge an 8% service fee to the buyer. Resale deducts a 5% platform fee from the seller, subject to the implemented minimum.
- Organizer administration, event operations, sales reporting, and gate scanning.
- Organizations use assisted onboarding and pay no setup or monthly subscription fee.
- Brazilian payment and privacy context, including PIX integration and LGPD-related functionality present in the product.
- Existing implementation: Next.js and React frontend with a Go backend.
- Product languages are Brazilian Portuguese and English. Brazil defaults to pt-BR; visitors identified outside Brazil default to English, and a persisted manual language choice always wins.
- Brazil remains the originating market and PIX/LGPD behavior remains available where applicable, while the public marketplace is designed for international visitors.
- Automobilismo is a supported sport category, localized as Motorsport in English; Formula 1, Formula E, Stock Car, and endurance are initial catalog leagues without implying official partnerships.

## Brand Commitments

- Product name: Catraca.
- Existing logo assets are available under `frontend/public/`.
- Confirmed service commitment: 24/7 human support.

## Evidence on Hand

- Working product implementation with public marketplace, buyer account, organizer administration, and gate-operation surfaces.
- Existing brand assets: `frontend/public/logo.png`, `frontend/public/logo_image.png`, and `frontend/public/full_logo.png`.
- No confirmed testimonials, customer names, adoption metrics, press coverage, or founding story are available and future work must not fabricate them.

## Product Principles

- Serve fans and organizers as equally important sides of the marketplace.
- Make events discoverable beyond fragmented team websites and stadium-only sales.
- Give smaller teams and underserved sports access to credible online ticketing.
- Keep purchase, ticket management, and venue entry consistent and trustworthy.
- Back the digital experience with always-available human support.
