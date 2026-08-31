// ─── Type Definitions ─────────────────────────────────────────────────────────
// These types mirror the API response shapes and are used throughout the app.

// SportType is a slug coming from the dynamic catalog. Older code may pass
// the legacy uppercase values; we keep them in the union for backwards
// compatibility, but new sports come straight from the API as lowercase slugs.
export type SportType = string;

export type EventStatus = "DRAFT" | "ON_SALE" | "SOLD_OUT" | "CANCELLED" | "EXPIRED";

export type SeatStatus = "AVAILABLE" | "RESERVED" | "SOLD" | "BLOCKED";

export type EventFormat = "MATCH" | "SINGLE";

export type SeatingMode = "RESERVED" | "GENERAL";

export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type ReservationStatus = "ACTIVE" | "EXPIRED" | "CONVERTED";

export interface Venue {
  id: string;
  name: string;
  city: string;
  state: string;
  countryCode?: string;
  administrativeArea?: string;
  postalCode?: string;
  addressLine1?: string;
  addressLine2?: string;
  timeZone?: string;
  capacity: number;
}

export interface Event {
  id: string;
  title: string;
  sport: SportType;
  league: string;
  venue: Venue;
  startsAt: string;
  endsAt?: string;
  timeZone?: string;
  countryCode?: string;
  currency?: string;
  minorUnit?: 0 | 2 | 3;
  commerce?: {
    status: "available" | "coming_soon" | "unavailable";
    paymentMethods?: string[];
  };
  status: EventStatus;
  serviceFeePercent: number;
  /**
   * MATCH renders "home vs away"; SINGLE renders the title alone — a road race,
   * a meet, an exhibition. Optional so an API response from before the field
   * existed still typechecks; treat a missing value as MATCH.
   */
  format?: EventFormat;
  /** RESERVED picks a seat on the arena map; GENERAL picks a category and a quantity. */
  seatingMode?: SeatingMode;
  homeTeam: string;
  awayTeam: string;
  imageUrl: string;
  minPriceCents: number;
  maxPriceCents: number;
  vibeChips?: string[];
}

export interface Seat {
  id: string;
  eventId: string;
  section: string;
  row: string;
  number: string;
  priceCents: number;
  status: SeatStatus;
  col: number;
  rowIndex: number;
  sectionImageUrl?: string;
}

export interface Reservation {
  id: string;
  seatId: string;
  userId: string;
  expiresAt: string;
  status: ReservationStatus;
}

export interface Order {
  id: string;
  userId: string;
  reservationIds: string[];
  totalCents: number;
  gatewayPaymentId: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Ticket {
  id: string;
  orderId: string;
  eventId: string;
  seatId: string;
  qrCode: string;
  status: "VALID" | "USED" | "CANCELLED";
  purchasedAt: string;
  /** Populated by the API via JOIN — present on list/get endpoints */
  event?: {
    id: string;
    title: string;
    /** Missing on responses cached before the field existed; treat as MATCH. */
    format?: EventFormat;
    homeTeam: string;
    awayTeam: string;
    league: string;
    sport: string;
    startsAt: string;
    imageUrl: string;
    venueName: string;
    venueCity: string;
  };
  seat?: {
    id: string;
    section: string;
    row: string;
    number: string;
    priceCents: number;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  role: string;
  createdAt: string;
}

// ─── Utility Functions ────────────────────────────────────────────────────────

/**
 * Deprecated: use `formatCurrencyLocale` from @/lib/i18n so amounts follow the
 * reader's locale. Kept for the remaining callers that have no locale in scope.
 */
export function formatCurrency(cents: number, currency = "BRL"): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function formatDate(iso: string, timeZone = "America/Sao_Paulo"): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

export function formatShortDate(iso: string, timeZone = "America/Sao_Paulo"): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone,
  }).format(new Date(iso));
}

