import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import { useAdminAuthStore } from "@/store/admin-auth";
import type { Venue, Event, Seat, EventStatus } from "./mock-data";

export interface AdminSection {
  id: string;
  eventId: string;
  name: string;
  imageUrl: string;
}

export interface CreateVenuePayload {
  name: string;
  city: string;
  state: string;
  countryCode: string;
  administrativeArea: string;
  postalCode: string;
  addressLine1: string;
  addressLine2?: string;
  timeZone: string;
  capacity: number;
}

export interface CreateEventPayload {
  title: string;
  sport: string;
  league: string;
  venueId: string;
  startsAtLocal: string;
  endsAtLocal: string;
  timeZone: string;
  /** Omitted means MATCH — the historical shape. */
  format?: "MATCH" | "SINGLE";
  /** Omitted means RESERVED — buyer picks a seat on the arena map. */
  seatingMode?: "RESERVED" | "GENERAL";
  homeTeam: string;
  awayTeam: string;
  imageUrl: string;
  serviceFeePercent: number;
  vibeChips: string[];
}

export interface UpdateEventPayload {
  title?: string;
  homeTeam?: string;
  awayTeam?: string;
  imageUrl?: string;
  vibeChips?: string[];
}

export interface CreateSectionPayload {
  name: string;
  imageUrl: string;
}

export interface SeatInput {
  section: string;
  row: string;
  number: string;
  priceCents: number;
  col: number;
  rowIndex: number;
}

function token() {
  return useAdminAuthStore.getState().adminToken;
}

// Venues
export interface AdminVenuesParams {
  q?: string;
  state?: string;
  city?: string;
  page?: number;
  limit?: number;
  /** Scoped listing for `platform_admin` (backend query `organization_id`). */
  organizationId?: string;
}

export interface PaginatedAdminVenues {
  venues: Venue[];
  total: number;
  page: number;
  limit: number;
}

export async function adminListVenues(
  params: AdminVenuesParams = {}
): Promise<PaginatedAdminVenues> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.state) qs.set("state", params.state);
  if (params.city) qs.set("city", params.city);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.organizationId) qs.set("organization_id", params.organizationId);
  const query = qs.toString();
  return apiFetch<PaginatedAdminVenues>(`/admin/venues${query ? `?${query}` : ""}`, {
    accessToken: token(),
  });
}

export async function adminListVenueStates(): Promise<string[]> {
  const res = await apiFetch<{ states: string[] }>("/admin/venues/states", {
    accessToken: token(),
  });
  return res.states;
}

export function useAdminVenues(params: AdminVenuesParams = {}) {
  return useQuery({
    queryKey: ["admin-venues", params],
    queryFn: () => adminListVenues(params),
  });
}

export function useAdminVenueStates() {
  return useQuery({
    queryKey: ["admin-venue-states"],
    queryFn: adminListVenueStates,
  });
}

export async function adminCreateVenue(payload: CreateVenuePayload): Promise<Venue> {
  return apiFetch<Venue>("/admin/venues", {
    method: "POST",
    body: JSON.stringify(payload),
    accessToken: token(),
  });
}

// Events
export interface AdminEventsParams {
  q?: string;
  status?: EventStatus | "";
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  organizationId?: string;
}

export interface PaginatedAdminEvents {
  events: Event[];
  total: number;
  page: number;
  limit: number;
}

export async function adminListEvents(
  params: AdminEventsParams = {}
): Promise<PaginatedAdminEvents> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.status) qs.set("status", params.status);
  if (params.dateFrom) qs.set("date_from", params.dateFrom);
  if (params.dateTo) qs.set("date_to", params.dateTo);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.organizationId) qs.set("organization_id", params.organizationId);
  const query = qs.toString();
  return apiFetch<PaginatedAdminEvents>(`/admin/events${query ? `?${query}` : ""}`, {
    accessToken: token(),
  });
}

export function useAdminEvents(params: AdminEventsParams = {}) {
  return useQuery({
    queryKey: ["admin-events", params],
    queryFn: () => adminListEvents(params),
  });
}

export async function adminGetEvent(id: string): Promise<Event> {
  return apiFetch<Event>(`/admin/events/${id}`, { accessToken: token() });
}

export async function adminCreateEvent(payload: CreateEventPayload): Promise<Event> {
  return apiFetch<Event>("/admin/events", {
    method: "POST",
    body: JSON.stringify(payload),
    accessToken: token(),
  });
}

export async function adminUpdateEvent(id: string, payload: UpdateEventPayload): Promise<Event> {
  return apiFetch<Event>(`/admin/events/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    accessToken: token(),
  });
}

export async function adminPublishEvent(id: string): Promise<Event> {
  return apiFetch<Event>(`/admin/events/${id}/publish`, {
    method: "POST",
    accessToken: token(),
  });
}

export interface CancelEventResponse {
  event: Event;
  refundsEnqueued: number;
  ticketsAffected: number;
}

export async function adminCancelEvent(id: string): Promise<CancelEventResponse> {
  return apiFetch<CancelEventResponse>(`/admin/events/${id}/cancel`, {
    method: "POST",
    accessToken: token(),
  });
}

// Sections
export async function adminListSections(eventId: string): Promise<AdminSection[]> {
  const res = await apiFetch<{ sections: AdminSection[] }>(`/admin/events/${eventId}/sections`, {
    accessToken: token(),
  });
  return res.sections;
}

export async function adminCreateSection(
  eventId: string,
  payload: CreateSectionPayload
): Promise<AdminSection> {
  return apiFetch<AdminSection>(`/admin/events/${eventId}/sections`, {
    method: "POST",
    body: JSON.stringify(payload),
    accessToken: token(),
  });
}

// Seats
export async function adminBatchCreateSeats(
  eventId: string,
  seats: SeatInput[]
): Promise<Seat[]> {
  const res = await apiFetch<{ seats: Seat[] }>(`/admin/events/${eventId}/seats/batch`, {
    method: "POST",
    body: JSON.stringify({ seats }),
    accessToken: token(),
  });
  return res.seats;
}

// Ticket scan
export interface ScanTicketResult {
  id: string;
  qrCode: string;
  status: "VALID" | "USED" | "CANCELLED";
  usedAt?: string;
  purchasedAt: string;
  event?: {
    id: string;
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

export interface ScanTicketConflict {
  error: string;
  ticket: ScanTicketResult;
}

/**
 * Validates a ticket at the gate.
 *
 * `eventId` scopes the check: without it the server can only tell whether the
 * ticket is valid *somewhere*, so a ticket for another fixture reads green.
 * Optional for compatibility with older callers.
 */
export async function adminScanTicket(qrCode: string, eventId?: string): Promise<ScanTicketResult> {
  return apiFetch<ScanTicketResult>("/admin/tickets/scan", {
    method: "POST",
    body: JSON.stringify({ qr_code: qrCode, event_id: eventId }),
    accessToken: token(),
  });
}

// ─── Dashboard Metrics ────────────────────────────────────────────────────────

export interface DashboardFinancial {
  revenueAllCents: number;
  revenue30dCents: number;
  paidOrdersAll: number;
  paidOrders30d: number;
  ticketsAll: number;
  tickets30d: number;
  avgTicketAllCents: number;
  avgTicket30dCents: number;
  serviceFeesAllCents: number;
  serviceFees30dCents: number;
}

export interface DailyRevenuePoint {
  day: string;
  revenueCents: number;
  ordersCount: number;
}

export interface SectionCount {
  section: string;
  ticketsCount: number;
}

export interface SportCount {
  sport: string;
  ticketsCount: number;
}

export interface TopEventMetric {
  eventId: string;
  title: string;
  homeTeam: string;
  awayTeam: string;
  venueName: string;
  ticketsSold: number;
  revenueCents: number;
}

export interface TicketStatusCount {
  status: "VALID" | "USED" | "CANCELLED";
  count: number;
}

export interface StadiumMetric {
  id: string;
  name: string;
  city: string;
  state: string;
  capacity: number;
  eventCount: number;
  totalSeats: number;
  ticketsSold: number;
  revenueCents: number;
  occupancy: number;
}

export interface OrderStatusMetric {
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  countAll: number;
  count30d: number;
  amountAllCents: number;
  amount30dCents: number;
}

export interface DashboardResale {
  activeListings: number;
  cancelledListings: number;
  soldListingsAll: number;
  resalePaidOrdersAll: number;
  resaleRevenueAllCents: number;
  resalePaidOrders30d: number;
  resaleRevenue30dCents: number;
}

export interface DashboardPlatform {
  organizationCount: number;
  userCount: number;
}

export interface OrgRevenueMetric {
  organizationId: string;
  name: string;
  slug: string;
  revenue30dCents: number;
  revenueAllCents: number;
}

export interface DashboardMetrics {
  financial: DashboardFinancial;
  dailyRevenue: DailyRevenuePoint[];
  ticketSections: SectionCount[];
  ticketSports: SportCount[];
  topEvents: TopEventMetric[];
  ticketStatuses: TicketStatusCount[];
  stadiums: StadiumMetric[];
  orderStatuses: OrderStatusMetric[];
  resale: DashboardResale;
  platform?: DashboardPlatform;
  organizationsRevenue?: OrgRevenueMetric[];
}

export async function adminGetMetrics(organizationId?: string): Promise<DashboardMetrics> {
  const qs = new URLSearchParams();
  if (organizationId) qs.set("organizationId", organizationId);
  const suffix = qs.toString();
  return apiFetch<DashboardMetrics>(`/admin/metrics${suffix ? `?${suffix}` : ""}`, {
    accessToken: token(),
  });
}

/** For `platform_admin`, pass a tenant UUID to scope metrics; omit for all tenants. Tenant admins ignore this. */
export function useAdminMetrics(platformOrganizationId?: string) {
  const role = useAdminAuthStore((s) => s.adminUser?.role);
  const hasToken = !!useAdminAuthStore((s) => s.adminToken);
  const scopedOrg =
    role === "platform_admin" && platformOrganizationId && platformOrganizationId.length > 0
      ? platformOrganizationId
      : undefined;
  return useQuery({
    queryKey: ["admin-metrics", role ?? "none", scopedOrg ?? "__all__"],
    queryFn: () => adminGetMetrics(scopedOrg),
    enabled: hasToken,
  });
}

export interface AdminOrganizationRow {
  id: string;
  name: string;
  slug: string;
  subscriptionStatus?: string;
  gatewayCustomerId?: string;
  gatewaySubscriptionId?: string;
  currentPeriodEnd?: string | null;
}

export interface AdminOrganizationListResponse {
  items: AdminOrganizationRow[];
  total: number;
}

export async function adminListOrganizations(): Promise<AdminOrganizationListResponse> {
  return apiFetch<AdminOrganizationListResponse>("/admin/organizations", {
    accessToken: token(),
  });
}

export function useAdminOrganizationsList(enabled: boolean) {
  const hasToken = useAdminAuthStore((s) => !!s.adminToken);
  return useQuery({
    queryKey: ["admin-organizations"],
    queryFn: adminListOrganizations,
    enabled: enabled && hasToken,
  });
}

export type OrganizerLeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface OrganizerLead {
  id: string;
  name: string;
  email: string;
  organization: string;
  phone: string;
  description: string;
  status: OrganizerLeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerLeadsParams {
  q?: string;
  status?: OrganizerLeadStatus | "";
  page?: number;
  limit?: number;
}

export interface OrganizerLeadsResponse {
  items: OrganizerLead[];
  total: number;
  page: number;
  pageSize: number;
}

export async function adminListOrganizerLeads(params: OrganizerLeadsParams = {}): Promise<OrganizerLeadsResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.status) qs.set("status", params.status);
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? 20));
  return apiFetch<OrganizerLeadsResponse>(`/admin/organizer-leads?${qs}`, { accessToken: token() });
}

export function useAdminOrganizerLeads(params: OrganizerLeadsParams, enabled: boolean) {
  return useQuery({
    queryKey: ["admin-organizer-leads", params],
    queryFn: () => adminListOrganizerLeads(params),
    enabled: enabled && !!useAdminAuthStore.getState().adminToken,
    placeholderData: (previous) => previous,
  });
}

export async function adminPatchOrganizerLead(id: string, body: { status?: OrganizerLeadStatus; notes?: string }): Promise<OrganizerLead> {
  return apiFetch<OrganizerLead>(`/admin/organizer-leads/${encodeURIComponent(id)}`, {
    method: "PATCH",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export function usePatchOrganizerLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; status?: OrganizerLeadStatus; notes?: string }) => adminPatchOrganizerLead(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-organizer-leads"] }),
  });
}

export async function adminCreateOrganization(body: {
  name: string;
  slug: string;
}): Promise<AdminOrganizationRow> {
  return apiFetch<AdminOrganizationRow>("/admin/organizations", {
    method: "POST",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminPatchOrganization(
  id: string,
  body: { name?: string; slug?: string }
): Promise<void> {
  await apiFetch<void>(`/admin/organizations/${id}`, {
    method: "PATCH",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminStartOrgSubscriptionCheckout(
  orgId: string
): Promise<{ subscriptionId: string; status: string; nextDueDate: string }> {
  return apiFetch<{ subscriptionId: string; status: string; nextDueDate: string }>(
    `/admin/organizations/${orgId}/billing/checkout`,
    {
      method: "POST",
      accessToken: token(),
      body: "{}",
    }
  );
}

/** Operator roles an organization's team can hold. `admin` is platform-granted. */
export type AdminOrgRole = "admin" | "organizer" | "staff";

export interface AdminOrgMember {
  id: string;
  name: string;
  email: string;
  role: AdminOrgRole;
  /** The signed-in operator's own row — never removable by themselves. */
  isSelf: boolean;
  /** Whether the signed-in operator may unlink this member. */
  canRemove: boolean;
}

export async function adminAddOrgMember(
  orgId: string,
  body: { email: string; role: AdminOrgRole }
): Promise<void> {
  await apiFetch<void>(`/admin/organizations/${orgId}/members`, {
    method: "POST",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminListOrgMembers(
  orgId: string
): Promise<{ items: AdminOrgMember[]; total: number }> {
  return apiFetch<{ items: AdminOrgMember[]; total: number }>(
    `/admin/organizations/${orgId}/members`,
    { accessToken: token() }
  );
}

export function useAdminOrgMembers(orgId: string | null) {
  const hasToken = useAdminAuthStore((s) => !!s.adminToken);
  return useQuery({
    queryKey: ["admin-org-members", orgId],
    queryFn: () => adminListOrgMembers(orgId!),
    enabled: !!orgId && hasToken,
  });
}

/**
 * Detaches a member from the organization. The account itself survives with its
 * orders and tickets — it only loses the operator panel.
 */
export async function adminRemoveOrgMember(orgId: string, userId: string): Promise<void> {
  await apiFetch<void>(`/admin/organizations/${orgId}/members/${userId}`, {
    method: "DELETE",
    accessToken: token(),
  });
}

export async function adminListEventSeats(eventId: string): Promise<Seat[]> {
  return apiFetch<Seat[]>(`/admin/events/${eventId}/seats`, {
    accessToken: token(),
  });
}

// ─── Catalog (sports & leagues) ───────────────────────────────────────────────

export interface CatalogSport {
  id: string;
  slug: string;
  label: string;
  icon: string;
  colorToken?: string;
  active: boolean;
}

export interface CatalogLeague {
  id: string;
  sportId: string;
  sportSlug: string;
  slug: string;
  label: string;
  active: boolean;
}

export async function adminListSports(): Promise<CatalogSport[]> {
  const res = await apiFetch<{ sports: CatalogSport[] }>("/admin/catalog/sports", {
    accessToken: token(),
  });
  return res.sports;
}

export async function adminCreateSport(body: {
  slug: string;
  label: string;
  icon: string;
  colorToken?: string;
}): Promise<CatalogSport> {
  return apiFetch<CatalogSport>("/admin/catalog/sports", {
    method: "POST",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminPatchSport(
  id: string,
  body: { label?: string; icon?: string; colorToken?: string; active?: boolean }
): Promise<CatalogSport> {
  return apiFetch<CatalogSport>(`/admin/catalog/sports/${id}`, {
    method: "PATCH",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminListLeagues(params: {
  sportId?: string;
  sport?: string;
} = {}): Promise<CatalogLeague[]> {
  const qs = new URLSearchParams();
  if (params.sportId) qs.set("sportId", params.sportId);
  if (params.sport) qs.set("sport", params.sport);
  const suffix = qs.toString();
  const res = await apiFetch<{ leagues: CatalogLeague[] }>(
    `/admin/catalog/leagues${suffix ? `?${suffix}` : ""}`,
    { accessToken: token() }
  );
  return res.leagues;
}

export async function adminCreateLeague(body: {
  sportId: string;
  slug: string;
  label: string;
}): Promise<CatalogLeague> {
  return apiFetch<CatalogLeague>("/admin/catalog/leagues", {
    method: "POST",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminPatchLeague(
  id: string,
  body: { label?: string; active?: boolean }
): Promise<CatalogLeague> {
  return apiFetch<CatalogLeague>(`/admin/catalog/leagues/${id}`, {
    method: "PATCH",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

// Public catalog (no auth required) — used by event filters and public forms.
export async function listPublicSports(): Promise<CatalogSport[]> {
  const res = await apiFetch<{ sports: CatalogSport[] }>("/catalog/sports");
  return res.sports;
}

export async function listPublicLeagues(sportSlug?: string): Promise<CatalogLeague[]> {
  const qs = sportSlug ? `?sport=${encodeURIComponent(sportSlug)}` : "";
  const res = await apiFetch<{ leagues: CatalogLeague[] }>(`/catalog/leagues${qs}`);
  return res.leagues;
}

// ─── Teams ───────────────────────────────────────────────────────────────────

export interface CatalogTeam {
  id: string;
  sportId: string;
  sportSlug: string;
  leagueId?: string;
  leagueSlug?: string;
  slug: string;
  name: string;
  shortName?: string;
  city?: string;
  logoUrl?: string;
  active: boolean;
}

export async function adminListTeams(params: {
  sportId?: string;
  leagueId?: string;
} = {}): Promise<CatalogTeam[]> {
  const qs = new URLSearchParams();
  if (params.sportId) qs.set("sportId", params.sportId);
  if (params.leagueId) qs.set("leagueId", params.leagueId);
  const suffix = qs.toString();
  const res = await apiFetch<{ teams: CatalogTeam[] }>(
    `/admin/catalog/teams${suffix ? `?${suffix}` : ""}`,
    { accessToken: token() }
  );
  return res.teams;
}

export async function adminCreateTeam(body: {
  sportId: string;
  leagueId?: string | null;
  slug: string;
  name: string;
  shortName?: string;
  city?: string;
  logoUrl?: string;
}): Promise<CatalogTeam> {
  return apiFetch<CatalogTeam>("/admin/catalog/teams", {
    method: "POST",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function adminPatchTeam(
  id: string,
  body: {
    leagueId?: string | null;
    name?: string;
    shortName?: string;
    city?: string;
    logoUrl?: string;
    active?: boolean;
  }
): Promise<CatalogTeam> {
  return apiFetch<CatalogTeam>(`/admin/catalog/teams/${id}`, {
    method: "PATCH",
    accessToken: token(),
    body: JSON.stringify(body),
  });
}

export async function listPublicTeams(params: {
  sport?: string;
  league?: string;
} = {}): Promise<CatalogTeam[]> {
  const qs = new URLSearchParams();
  if (params.sport) qs.set("sport", params.sport);
  if (params.league) qs.set("league", params.league);
  const suffix = qs.toString();
  const res = await apiFetch<{ teams: CatalogTeam[] }>(
    `/catalog/teams${suffix ? `?${suffix}` : ""}`
  );
  return res.teams;
}
