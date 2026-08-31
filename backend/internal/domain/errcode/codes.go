// Code generated from the service's error messages by hand-run tooling.
// Adding an error means declaring its code here and adding the matching
// translations on the client. The frontend guard
// (frontend/scripts/validate-i18n.mjs) fails when a code here has no
// translation, or when a message in the Go source is missing from the registry.

package errcode

import "strings"

// Codes for errors a user can act on. Failures with no actionable detail are
// not listed: they resolve to the per-status code from GenericForStatus.
const (
	CodeAccessRestrictedToAdminOrganizerStaffAndPlatform Code = "ACCESS_RESTRICTED_TO_ADMIN_ORGANIZER_STAFF_AND_PLATFORM"
	CodeAccountIsNotLinkedToAnOrganization               Code = "ACCOUNT_IS_NOT_LINKED_TO_AN_ORGANIZATION"
	CodeActiveSubscriptionRequired                       Code = "ACTIVE_SUBSCRIPTION_REQUIRED"
	CodeAnotherBuyerIsFinalizingThisListing              Code = "ANOTHER_BUYER_IS_FINALIZING_THIS_LISTING"
	CodeAtLeastOneReservationidIsRequired                Code = "AT_LEAST_ONE_RESERVATIONID_IS_REQUIRED"
	CodeAtLeastOneReservationIsRequired                  Code = "AT_LEAST_ONE_RESERVATION_IS_REQUIRED"
	CodeAtLeastOneSeatIsRequired                         Code = "AT_LEAST_ONE_SEAT_IS_REQUIRED"
	CodeAtLeastOneSeatMustBeProvided                     Code = "AT_LEAST_ONE_SEAT_MUST_BE_PROVIDED"
	CodeAwayTeamIsRequired                               Code = "AWAY_TEAM_IS_REQUIRED"
	CodeCanOnlyManageOwnOrganizationMembers              Code = "CAN_ONLY_MANAGE_OWN_ORGANIZATION_MEMBERS"
	CodeCancellationUseCaseNotConfigured                 Code = "CANCELLATION_USE_CASE_NOT_CONFIGURED"
	CodeAccountAlreadyBelongsToAnOrganization            Code = "ACCOUNT_ALREADY_BELONGS_TO_AN_ORGANIZATION"
	CodeInvalidPayoutDocument                            Code = "INVALID_PAYOUT_DOCUMENT"
	CodeBuyerDocumentIsRequiredForThisMarket             Code = "BUYER_DOCUMENT_IS_REQUIRED_FOR_THIS_MARKET"
	CodeBuyerDocumentTypeIsNotAcceptedInThisMarket       Code = "BUYER_DOCUMENT_TYPE_IS_NOT_ACCEPTED_IN_THIS_MARKET"
	CodeOrganizationSlugIsUnavailable                    Code = "ORGANIZATION_SLUG_IS_UNAVAILABLE"
	CodeOwnerAccountDetailsAreRequired                   Code = "OWNER_ACCOUNT_DETAILS_ARE_REQUIRED"
	CodePayoutDocumentIsRequired                         Code = "PAYOUT_DOCUMENT_IS_REQUIRED"
	CodePayoutDocumentTypeNotAccepted                    Code = "PAYOUT_DOCUMENT_TYPE_NOT_ACCEPTED"
	CodePayoutLegalNameIsRequired                        Code = "PAYOUT_LEGAL_NAME_IS_REQUIRED"
	CodePayoutProfileRequiredToPublishPaidEvents         Code = "PAYOUT_PROFILE_REQUIRED_TO_PUBLISH_PAID_EVENTS"
	CodeCannotBlockASoldSeat                             Code = "CANNOT_BLOCK_A_SOLD_SEAT"
	CodeCannotChangeYourOwnMembership                    Code = "CANNOT_CHANGE_YOUR_OWN_MEMBERSHIP"
	CodeOnlyTheOrganizationOwnerMayAssignOrganizerRole   Code = "ONLY_THE_ORGANIZATION_OWNER_MAY_ASSIGN_ORGANIZER_ROLE"
	CodeUserAlreadyBelongsToAnotherOrganization          Code = "USER_ALREADY_BELONGS_TO_ANOTHER_ORGANIZATION"
	CodeCannotCancelAUsedTicket                          Code = "CANNOT_CANCEL_A_USED_TICKET"
	CodeCannotConvertAnExpiredReservation                Code = "CANNOT_CONVERT_AN_EXPIRED_RESERVATION"
	CodeCannotPurchaseYourOwnResaleListing               Code = "CANNOT_PURCHASE_YOUR_OWN_RESALE_LISTING"
	CodeCannotReserveMoreThan6SeatsPerOrder              Code = "CANNOT_RESERVE_MORE_THAN_6_SEATS_PER_ORDER"
	CodeCardBrandIsRequired                              Code = "CARD_BRAND_IS_REQUIRED"
	CodeCardDataIsRequired                               Code = "CARD_DATA_IS_REQUIRED"
	CodeCardDataIsRequiredForCreditPayments              Code = "CARD_DATA_IS_REQUIRED_FOR_CREDIT_PAYMENTS"
	CodeCardExpMonthInvalid                              Code = "CARD_EXP_MONTH_INVALID"
	CodeCardExpYearInvalid                               Code = "CARD_EXP_YEAR_INVALID"
	CodeCardLast4MustBeExactly4Digits                    Code = "CARD_LAST4_MUST_BE_EXACTLY_4_DIGITS"
	CodeCPFAlreadyRegistered                             Code = "CPF_ALREADY_REGISTERED"
	CodeEmailAlreadyRegistered                           Code = "EMAIL_ALREADY_REGISTERED"
	CodeEmailAndPasswordAreRequired                      Code = "EMAIL_AND_PASSWORD_ARE_REQUIRED"
	CodeEmailIsRequired                                  Code = "EMAIL_IS_REQUIRED"
	CodeEventDoesNotBelongToThisOrganization             Code = "EVENT_DOES_NOT_BELONG_TO_THIS_ORGANIZATION"
	CodeEventidAndAtLeastOneSeatidAreRequired            Code = "EVENTID_AND_AT_LEAST_ONE_SEATID_ARE_REQUIRED"
	CodeEventIsAlreadyCancelled                          Code = "EVENT_IS_ALREADY_CANCELLED"
	CodeEventLeagueIsRequired                            Code = "EVENT_LEAGUE_IS_REQUIRED"
	CodeEventNotFound                                    Code = "EVENT_NOT_FOUND"
	CodeEventNotInScope                                  Code = "EVENT_NOT_IN_SCOPE"
	CodeEventStartTimeIsRequired                         Code = "EVENT_START_TIME_IS_REQUIRED"
	CodeEventTitleIsRequired                             Code = "EVENT_TITLE_IS_REQUIRED"
	CodeEventVenueIDIsRequired                           Code = "EVENT_VENUE_ID_IS_REQUIRED"
	CodeFieldInvalid                                     Code = "FIELD_INVALID"
	CodeHoldidIsRequired                                 Code = "HOLDID_IS_REQUIRED"
	CodeHoldNotFound                                     Code = "HOLD_NOT_FOUND"
	CodeHomeTeamIsRequired                               Code = "HOME_TEAM_IS_REQUIRED"
	CodeInsufficientPermissions                          Code = "INSUFFICIENT_PERMISSIONS"
	CodeInsufficientPermissionsForAdminMetrics           Code = "INSUFFICIENT_PERMISSIONS_FOR_ADMIN_METRICS"
	CodeInvalid                                          Code = "INVALID"
	CodeInvalidCPF                                       Code = "INVALID_CPF"
	CodeInvalidCredentials                               Code = "INVALID_CREDENTIALS"
	CodeInvalidDateRange                                 Code = "INVALID_DATE_RANGE"
	CodeInvalidEmail                                     Code = "INVALID_EMAIL"
	CodeInvalidEmailFormat                               Code = "INVALID_EMAIL_FORMAT"
	CodeInvalidEmailOrPassword                           Code = "INVALID_EMAIL_OR_PASSWORD"
	CodeInvalidEventid                                   Code = "INVALID_EVENTID"
	CodeInvalidEventID                                   Code = "INVALID_EVENT_ID"
	CodeInvalidFavoriteSport                             Code = "INVALID_FAVORITE_SPORT"
	CodeInvalidHoldID                                    Code = "INVALID_HOLD_ID"
	CodeInvalidJsonBody                                  Code = "INVALID_JSON_BODY"
	CodeInvalidLeadID                                    Code = "INVALID_LEAD_ID"
	CodeInvalidLeagueid                                  Code = "INVALID_LEAGUEID"
	CodeInvalidLeagueID                                  Code = "INVALID_LEAGUE_ID"
	CodeInvalidListingID                                 Code = "INVALID_LISTING_ID"
	CodeInvalidNotificationGroup                         Code = "INVALID_NOTIFICATION_GROUP"
	CodeInvalidOrderID                                   Code = "INVALID_ORDER_ID"
	CodeInvalidOrderKind                                 Code = "INVALID_ORDER_KIND"
	CodeInvalidOrExpiredResaleCheckoutHold               Code = "INVALID_OR_EXPIRED_RESALE_CHECKOUT_HOLD"
	CodeInvalidOrExpiredResetToken                       Code = "INVALID_OR_EXPIRED_RESET_TOKEN"
	CodeInvalidOrExpiredToken                            Code = "INVALID_OR_EXPIRED_TOKEN"
	CodeInvalidOrganizationid                            Code = "INVALID_ORGANIZATIONID"
	CodeInvalidOrganizationID                            Code = "INVALID_ORGANIZATION_ID"
	CodeInvalidPage                                      Code = "INVALID_PAGE"
	CodeInvalidPagesize                                  Code = "INVALID_PAGESIZE"
	CodeInvalidPaymentMethod                             Code = "INVALID_PAYMENT_METHOD"
	CodeInvalidPaymentMethodID                           Code = "INVALID_PAYMENT_METHOD_ID"
	CodeInvalidPricecents                                Code = "INVALID_PRICECENTS"
	CodeInvalidPriceRange                                Code = "INVALID_PRICE_RANGE"
	CodeInvalidQRPayload                                 Code = "INVALID_QR_PAYLOAD"
	CodeInvalidRefreshToken                              Code = "INVALID_REFRESH_TOKEN"
	CodeInvalidRequestBody                               Code = "INVALID_REQUEST_BODY"
	CodeInvalidReservationid                             Code = "INVALID_RESERVATIONID"
	CodeInvalidReservationID                             Code = "INVALID_RESERVATION_ID"
	CodeInvalidSavedcardid                               Code = "INVALID_SAVEDCARDID"
	CodeInvalidScope                                     Code = "INVALID_SCOPE"
	CodeInvalidSeatid                                    Code = "INVALID_SEATID"
	CodeInvalidSeatStatusTransition                      Code = "INVALID_SEAT_STATUS_TRANSITION"
	CodeInvalidSlug                                      Code = "INVALID_SLUG"
	CodeInvalidSlugUseLowercaseLettersNumbersDashes      Code = "INVALID_SLUG_USE_LOWERCASE_LETTERS_NUMBERS_DASHES"
	CodeInvalidSort                                      Code = "INVALID_SORT"
	CodeInvalidSport                                     Code = "INVALID_SPORT"
	CodeInvalidSportid                                   Code = "INVALID_SPORTID"
	CodeInvalidSportID                                   Code = "INVALID_SPORT_ID"
	CodeInvalidSportType                                 Code = "INVALID_SPORT_TYPE"
	CodeInvalidStartsatFormatUseRfc3339                  Code = "INVALID_STARTSAT_FORMAT_USE_RFC3339"
	CodeInvalidStatus                                    Code = "INVALID_STATUS"
	CodeInvalidTeamID                                    Code = "INVALID_TEAM_ID"
	CodeInvalidTicketID                                  Code = "INVALID_TICKET_ID"
	CodeInvalidToken                                     Code = "INVALID_TOKEN"
	CodeInvalidVenueid                                   Code = "INVALID_VENUEID"
	CodeLabelCannotBeEmpty                               Code = "LABEL_CANNOT_BE_EMPTY"
	CodeLabelIsRequired                                  Code = "LABEL_IS_REQUIRED"
	CodeLeagueDoesNotBelongToSport                       Code = "LEAGUE_DOES_NOT_BELONG_TO_SPORT"
	CodeLeagueNotFound                                   Code = "LEAGUE_NOT_FOUND"
	CodeLeagueSportMismatch                              Code = "LEAGUE_SPORT_MISMATCH"
	CodeListingIsNotAvailable                            Code = "LISTING_IS_NOT_AVAILABLE"
	CodeListingNotFound                                  Code = "LISTING_NOT_FOUND"
	CodeMissingAuthentication                            Code = "MISSING_AUTHENTICATION"
	CodeMissingRefreshToken                              Code = "MISSING_REFRESH_TOKEN"
	CodeNameCannotBeEmpty                                Code = "NAME_CANNOT_BE_EMPTY"
	CodeNameCityStateAndCapacityAreRequired              Code = "NAME_CITY_STATE_AND_CAPACITY_ARE_REQUIRED"
	CodeNameEmailAndOrganizationAreRequired              Code = "NAME_EMAIL_AND_ORGANIZATION_ARE_REQUIRED"
	CodeNameEmailPasswordAndCPFAreRequired               Code = "NAME_EMAIL_PASSWORD_AND_CPF_ARE_REQUIRED"
	CodeNameIsRequired                                   Code = "NAME_IS_REQUIRED"
	CodeNotesExceedTheAllowedLength                      Code = "NOTES_EXCEED_THE_ALLOWED_LENGTH"
	CodeOneOrMoreFieldsExceedTheAllowedLength            Code = "ONE_OR_MORE_FIELDS_EXCEED_THE_ALLOWED_LENGTH"
	CodeOneOrMoreSeatsAreAlreadyLocked                   Code = "ONE_OR_MORE_SEATS_ARE_ALREADY_LOCKED"
	CodeOneOrMoreSeatsAreAlreadyReservedBy               Code = "ONE_OR_MORE_SEATS_ARE_ALREADY_RESERVED_BY"
	CodeOneOrMoreSeatsAreNotAvailable                    Code = "ONE_OR_MORE_SEATS_ARE_NOT_AVAILABLE"
	CodeOnlyActiveReservationsCanBeConverted             Code = "ONLY_ACTIVE_RESERVATIONS_CAN_BE_CONVERTED"
	CodeOnlyActiveReservationsCanExpire                  Code = "ONLY_ACTIVE_RESERVATIONS_CAN_EXPIRE"
	CodeOnlyDraftEventsCanBePublished                    Code = "ONLY_DRAFT_EVENTS_CAN_BE_PUBLISHED"
	CodeOnlyOnSaleEventsCanBeMarkedAs                    Code = "ONLY_ON_SALE_EVENTS_CAN_BE_MARKED_AS"
	CodeOnlyPlatformAdminMayManageThisAccount            Code = "ONLY_PLATFORM_ADMIN_MAY_MANAGE_THIS_ACCOUNT"
	CodeOnlyPlatformAdministratorsMayAssignOrganizerRole Code = "ONLY_PLATFORM_ADMINISTRATORS_MAY_ASSIGN_ORGANIZER_ROLE"
	CodeOnlyPlatformAdministratorsMayAssignTheAdminRole  Code = "ONLY_PLATFORM_ADMINISTRATORS_MAY_ASSIGN_THE_ADMIN_ROLE"
	CodeOnlyValidTicketsCanBeUsed                        Code = "ONLY_VALID_TICKETS_CAN_BE_USED"
	CodeOrderDoesNotBelongToThisOrganization             Code = "ORDER_DOES_NOT_BELONG_TO_THIS_ORGANIZATION"
	CodeOrderIsNotInPaidState                            Code = "ORDER_IS_NOT_IN_PAID_STATE"
	CodeOrderIsNotInPendingState                         Code = "ORDER_IS_NOT_IN_PENDING_STATE"
	CodeOrderIsNotPending                                Code = "ORDER_IS_NOT_PENDING"
	CodeOrderIsNotPendingPayment                         Code = "ORDER_IS_NOT_PENDING_PAYMENT"
	CodeOrderIsNotZeroCost                               Code = "ORDER_IS_NOT_ZERO_COST"
	CodeOrderMustHaveAtLeastOneReservation               Code = "ORDER_MUST_HAVE_AT_LEAST_ONE_RESERVATION"
	CodeOrderNotFound                                    Code = "ORDER_NOT_FOUND"
	CodeOrderRequiresPayment                             Code = "ORDER_REQUIRES_PAYMENT"
	CodeOrderTotalMustNotBeNegative                      Code = "ORDER_TOTAL_MUST_NOT_BE_NEGATIVE"
	CodeOrderUserIDIsRequired                            Code = "ORDER_USER_ID_IS_REQUIRED"
	CodeOrganizationidIsRequired                         Code = "ORGANIZATIONID_IS_REQUIRED"
	CodeOrganizationidIsRequiredForThisOperation         Code = "ORGANIZATIONID_IS_REQUIRED_FOR_THIS_OPERATION"
	CodeOrganizationIsRequiredForTenantAdminMetrics      Code = "ORGANIZATION_IS_REQUIRED_FOR_TENANT_ADMIN_METRICS"
	CodeOrganizationNameIsRequired                       Code = "ORGANIZATION_NAME_IS_REQUIRED"
	CodeOrganizationNotFound                             Code = "ORGANIZATION_NOT_FOUND"
	CodeOrganizationSlugIsRequired                       Code = "ORGANIZATION_SLUG_IS_REQUIRED"
	CodeOrganizationSlugMustBeBetween2And100             Code = "ORGANIZATION_SLUG_MUST_BE_BETWEEN_2_AND_100"
	CodeOrganizationSlugMustBeLowercaseLettersDigitsAnd  Code = "ORGANIZATION_SLUG_MUST_BE_LOWERCASE_LETTERS_DIGITS_AND"
	CodeOrganizationSubscriptionIsNotConfigured          Code = "ORGANIZATION_SUBSCRIPTION_IS_NOT_CONFIGURED"
	CodeOrganizerLeadNotFound                            Code = "ORGANIZER_LEAD_NOT_FOUND"
	CodeOrgslugIsRequired                                Code = "ORGSLUG_IS_REQUIRED"
	CodePasswordMustBeAtLeast8Characters                 Code = "PASSWORD_MUST_BE_AT_LEAST_8_CHARACTERS"
	CodePaymentGatewayIsNotConfigured                    Code = "PAYMENT_GATEWAY_IS_NOT_CONFIGURED"
	CodePaymentMethodNotFound                            Code = "PAYMENT_METHOD_NOT_FOUND"
	CodePriceIsAboveTheAllowedCapForThis                 Code = "PRICE_IS_ABOVE_THE_ALLOWED_CAP_FOR_THIS"
	CodePriceMustBePositive                              Code = "PRICE_MUST_BE_POSITIVE"
	CodePrimaryOrderMustNotReferenceAResaleListing       Code = "PRIMARY_ORDER_MUST_NOT_REFERENCE_A_RESALE_LISTING"
	CodeQRCodeIsRequired                                 Code = "QR_CODE_IS_REQUIRED"
	CodeQRPayloadExpired                                 Code = "QR_PAYLOAD_EXPIRED"
	CodeQRPayloadSignatureMismatch                       Code = "QR_PAYLOAD_SIGNATURE_MISMATCH"
	CodeQRSignerNotConfigured                            Code = "QR_SIGNER_NOT_CONFIGURED"
	CodeResaleOrderMustNotHaveSeatReservations           Code = "RESALE_ORDER_MUST_NOT_HAVE_SEAT_RESERVATIONS"
	CodeResaleOrderRequiresResaleListingID               Code = "RESALE_ORDER_REQUIRES_RESALE_LISTING_ID"
	CodeReservationDoesNotBelongToThisUser               Code = "RESERVATION_DOES_NOT_BELONG_TO_THIS_USER"
	CodeReservationDoesNotBelongToYou                    Code = "RESERVATION_DOES_NOT_BELONG_TO_YOU"
	CodeReservationExpirationIsRequired                  Code = "RESERVATION_EXPIRATION_IS_REQUIRED"
	CodeReservationExpired                               Code = "RESERVATION_EXPIRED"
	CodeReservationHasExpired                            Code = "RESERVATION_HAS_EXPIRED"
	CodeReservationIsNotActive                           Code = "RESERVATION_IS_NOT_ACTIVE"
	CodeReservationNotFound                              Code = "RESERVATION_NOT_FOUND"
	CodeReservationsDoNotBelongToThisOrganization        Code = "RESERVATIONS_DO_NOT_BELONG_TO_THIS_ORGANIZATION"
	CodeReservationSeatIDIsRequired                      Code = "RESERVATION_SEAT_ID_IS_REQUIRED"
	CodeReservationUserIDIsRequired                      Code = "RESERVATION_USER_ID_IS_REQUIRED"
	CodeRoleMustBeAdminOrganizerOrStaff                  Code = "ROLE_MUST_BE_ADMIN_ORGANIZER_OR_STAFF"
	CodeRoleMustBeOrganizerOrStaff                       Code = "ROLE_MUST_BE_ORGANIZER_OR_STAFF"
	CodeSeatDoesNotBelongToTheEvent                      Code = "SEAT_DOES_NOT_BELONG_TO_THE_EVENT"
	CodeSeatEventIDIsRequired                            Code = "SEAT_EVENT_ID_IS_REQUIRED"
	CodeSeatIsAlreadyLockedByAnotherUser                 Code = "SEAT_IS_ALREADY_LOCKED_BY_ANOTHER_USER"
	CodeSeatIsNotAvailable                               Code = "SEAT_IS_NOT_AVAILABLE"
	CodeSeatIsNotReserved                                Code = "SEAT_IS_NOT_RESERVED"
	CodeSeatNumberIsRequired                             Code = "SEAT_NUMBER_IS_REQUIRED"
	CodeSeatPriceMustBePositive                          Code = "SEAT_PRICE_MUST_BE_POSITIVE"
	CodeSeatRowIsRequired                                Code = "SEAT_ROW_IS_REQUIRED"
	CodeSeatSectionIsRequired                            Code = "SEAT_SECTION_IS_REQUIRED"
	CodeSectionEventIDIsRequired                         Code = "SECTION_EVENT_ID_IS_REQUIRED"
	CodeSectionNameIsRequired                            Code = "SECTION_NAME_IS_REQUIRED"
	CodeServerMisconfiguration                           Code = "SERVER_MISCONFIGURATION"
	CodeServiceFeePercentMustBeBetween0And               Code = "SERVICE_FEE_PERCENT_MUST_BE_BETWEEN_0_AND"
	CodeSportIsInactive                                  Code = "SPORT_IS_INACTIVE"
	CodeSportNotFound                                    Code = "SPORT_NOT_FOUND"
	CodeSportNotFoundInCatalog                           Code = "SPORT_NOT_FOUND_IN_CATALOG"
	CodeStatusOrNotesIsRequired                          Code = "STATUS_OR_NOTES_IS_REQUIRED"
	CodeStreamingNotSupported                            Code = "STREAMING_NOT_SUPPORTED"
	CodeSubscriptionDoesNotAllowThisAction               Code = "SUBSCRIPTION_DOES_NOT_ALLOW_THIS_ACTION"
	CodeSubscriptionIsNotConfigured                      Code = "SUBSCRIPTION_IS_NOT_CONFIGURED"
	CodeTeamNotFound                                     Code = "TEAM_NOT_FOUND"
	CodeTicketAlreadyHasAnActiveResaleListing            Code = "TICKET_ALREADY_HAS_AN_ACTIVE_RESALE_LISTING"
	CodeTicketAlreadyUsed                                Code = "TICKET_ALREADY_USED"
	CodeTicketCancelled                                  Code = "TICKET_CANCELLED"
	CodeTicketEventIDIsRequired                          Code = "TICKET_EVENT_ID_IS_REQUIRED"
	CodeTicketHolderUserIDIsRequired                     Code = "TICKET_HOLDER_USER_ID_IS_REQUIRED"
	CodeTicketIsCancelled                                Code = "TICKET_IS_CANCELLED"
	CodeTicketIsNotEligibleForResale                     Code = "TICKET_IS_NOT_ELIGIBLE_FOR_RESALE"
	CodeTicketIsNotValid                                 Code = "TICKET_IS_NOT_VALID"
	CodeTicketNotFound                                   Code = "TICKET_NOT_FOUND"
	CodeTicketNotOwnedByUser                             Code = "TICKET_NOT_OWNED_BY_USER"
	CodeTicketOrderIDIsRequired                          Code = "TICKET_ORDER_ID_IS_REQUIRED"
	CodeTicketSeatIDIsRequired                           Code = "TICKET_SEAT_ID_IS_REQUIRED"
	CodeTicketWrongEvent                                 Code = "TICKET_WRONG_EVENT"
	CodeTokenAndPasswordAreRequired                      Code = "TOKEN_AND_PASSWORD_ARE_REQUIRED"
	CodeTokenHasExpired                                  Code = "TOKEN_HAS_EXPIRED"
	CodeTokenNotFoundOrExpired                           Code = "TOKEN_NOT_FOUND_OR_EXPIRED"
	CodeUserCPFHashIsRequired                            Code = "USER_CPF_HASH_IS_REQUIRED"
	CodeUserEmailIsRequired                              Code = "USER_EMAIL_IS_REQUIRED"
	CodeUserHasReachedTheMaximumNumberOfPayment          Code = "USER_HAS_REACHED_THE_MAXIMUM_NUMBER_OF_PAYMENT"
	CodeUserIsNotAMemberOfThisOrganization               Code = "USER_IS_NOT_A_MEMBER_OF_THIS_ORGANIZATION"
	CodeUserNameIsRequired                               Code = "USER_NAME_IS_REQUIRED"
	CodeUserNotFound                                     Code = "USER_NOT_FOUND"
	CodeUserPasswordHashIsRequired                       Code = "USER_PASSWORD_HASH_IS_REQUIRED"
	CodeVenueCapacityMustBePositive                      Code = "VENUE_CAPACITY_MUST_BE_POSITIVE"
	CodeVenueCityIsRequired                              Code = "VENUE_CITY_IS_REQUIRED"
	CodeVenueNameIsRequired                              Code = "VENUE_NAME_IS_REQUIRED"
	CodeVenueNotFound                                    Code = "VENUE_NOT_FOUND"
	CodeVenueNotInScope                                  Code = "VENUE_NOT_IN_SCOPE"
	CodeVenueOrganizationIDIsRequired                    Code = "VENUE_ORGANIZATION_ID_IS_REQUIRED"
	CodeVenueStateIsRequired                             Code = "VENUE_STATE_IS_REQUIRED"
	CodeVenueStateMustBe2CharactersUf                    Code = "VENUE_STATE_MUST_BE_2_CHARACTERS_UF"
)

// registry maps the message produced by the service to its stable code.
// Rewording a message means updating its key here; the code must not change,
// because that is what clients translate.
var registry = map[string]Code{
	"access restricted to admin, organizer, staff and platform_admin accounts": CodeAccessRestrictedToAdminOrganizerStaffAndPlatform,
	"account is not linked to an organization":                                 CodeAccountIsNotLinkedToAnOrganization,
	"active subscription required":                                             CodeActiveSubscriptionRequired,
	"account already belongs to an organization":                               CodeAccountAlreadyBelongsToAnOrganization,
	"buyer document is required for this market":                               CodeBuyerDocumentIsRequiredForThisMarket,
	"buyer document type is not accepted in this market":                       CodeBuyerDocumentTypeIsNotAcceptedInThisMarket,
	"invalid payout document":                                                  CodeInvalidPayoutDocument,
	"organization slug is unavailable":                                         CodeOrganizationSlugIsUnavailable,
	"owner account details are required":                                       CodeOwnerAccountDetailsAreRequired,
	"payout document is required":                                              CodePayoutDocumentIsRequired,
	"payout document type is not accepted in this country":                     CodePayoutDocumentTypeNotAccepted,
	"payout legal name is required":                                            CodePayoutLegalNameIsRequired,
	"payout profile required to publish paid events":                           CodePayoutProfileRequiredToPublishPaidEvents,
	"another buyer is finalizing this listing":                                 CodeAnotherBuyerIsFinalizingThisListing,
	"only the organization owner may assign the organizer role":                CodeOnlyTheOrganizationOwnerMayAssignOrganizerRole,
	"only platform administrators may assign the admin role":                   CodeOnlyPlatformAdministratorsMayAssignTheAdminRole,
	"only platform administrators may manage this account":                     CodeOnlyPlatformAdminMayManageThisAccount,
	"user already belongs to another organization":                             CodeUserAlreadyBelongsToAnotherOrganization,
	"user is not a member of this organization":                                CodeUserIsNotAMemberOfThisOrganization,
	"you can only manage members of your own organization":                     CodeCanOnlyManageOwnOrganizationMembers,
	"you cannot change your own membership":                                    CodeCannotChangeYourOwnMembership,
	"role must be admin, organizer or staff":                                   CodeRoleMustBeAdminOrganizerOrStaff,
	"at least one reservation is required":                                     CodeAtLeastOneReservationIsRequired,
	"at least one reservationId is required":                                   CodeAtLeastOneReservationidIsRequired,
	"at least one seat is required":                                            CodeAtLeastOneSeatIsRequired,
	"at least one seat must be provided":                                       CodeAtLeastOneSeatMustBeProvided,
	"away team is required":                                                    CodeAwayTeamIsRequired,
	"cancellation use case not configured":                                     CodeCancellationUseCaseNotConfigured,
	"cannot block a sold seat":                                                 CodeCannotBlockASoldSeat,
	"cannot cancel a used ticket":                                              CodeCannotCancelAUsedTicket,
	"cannot convert an expired reservation":                                    CodeCannotConvertAnExpiredReservation,
	"cannot purchase your own resale listing":                                  CodeCannotPurchaseYourOwnResaleListing,
	"cannot reserve more than 6 seats per order":                               CodeCannotReserveMoreThan6SeatsPerOrder,
	"card brand is required":                                                   CodeCardBrandIsRequired,
	"card data is required":                                                    CodeCardDataIsRequired,
	"card data is required for credit payments":                                CodeCardDataIsRequiredForCreditPayments,
	"card exp_month must be between 1 and 12":                                  CodeCardExpMonthInvalid,
	"card exp_year must be a valid year":                                       CodeCardExpYearInvalid,
	"card last4 must be exactly 4 digits":                                      CodeCardLast4MustBeExactly4Digits,
	"CPF already registered":                                                   CodeCPFAlreadyRegistered,
	"email already registered":                                                 CodeEmailAlreadyRegistered,
	"email and password are required":                                          CodeEmailAndPasswordAreRequired,
	"email is required":                                                        CodeEmailIsRequired,
	"event does not belong to this organization":                               CodeEventDoesNotBelongToThisOrganization,
	"event is already cancelled":                                               CodeEventIsAlreadyCancelled,
	"event league is required":                                                 CodeEventLeagueIsRequired,
	"event not found":                                                          CodeEventNotFound,
	"event not in scope":                                                       CodeEventNotInScope,
	"event start time is required":                                             CodeEventStartTimeIsRequired,
	"event title is required":                                                  CodeEventTitleIsRequired,
	"event venue ID is required":                                               CodeEventVenueIDIsRequired,
	"eventId and at least one seatId are required":                             CodeEventidAndAtLeastOneSeatidAreRequired,
	"hold not found":                                                           CodeHoldNotFound,
	"holdId is required":                                                       CodeHoldidIsRequired,
	"home team is required":                                                    CodeHomeTeamIsRequired,
	"ingresso cancelado":                                                       CodeTicketCancelled,
	"ingresso já utilizado":                                                    CodeTicketAlreadyUsed,
	"ingresso não encontrado":                                                  CodeTicketNotFound,
	"insufficient permissions":                                                 CodeInsufficientPermissions,
	"insufficient permissions for admin metrics":                               CodeInsufficientPermissionsForAdminMetrics,
	"invalid ":                                CodeInvalid,
	"invalid CPF":                             CodeInvalidCPF,
	"invalid credentials":                     CodeInvalidCredentials,
	"invalid date range":                      CodeInvalidDateRange,
	"invalid email":                           CodeInvalidEmail,
	"invalid email format":                    CodeInvalidEmailFormat,
	"invalid email or password":               CodeInvalidEmailOrPassword,
	"invalid event id":                        CodeInvalidEventID,
	"invalid event ID":                        CodeInvalidEventID,
	"invalid eventId":                         CodeInvalidEventid,
	"invalid favorite sport":                  CodeInvalidFavoriteSport,
	"invalid hold id":                         CodeInvalidHoldID,
	"invalid JSON body":                       CodeInvalidJsonBody,
	"invalid lead id":                         CodeInvalidLeadID,
	"invalid league id":                       CodeInvalidLeagueID,
	"invalid leagueId":                        CodeInvalidLeagueid,
	"invalid listing id":                      CodeInvalidListingID,
	"invalid notification group":              CodeInvalidNotificationGroup,
	"invalid or expired resale checkout hold": CodeInvalidOrExpiredResaleCheckoutHold,
	"invalid or expired reset token":          CodeInvalidOrExpiredResetToken,
	"invalid or expired token":                CodeInvalidOrExpiredToken,
	"invalid order ID":                        CodeInvalidOrderID,
	"invalid order kind":                      CodeInvalidOrderKind,
	"invalid organization id":                 CodeInvalidOrganizationID,
	"invalid organizationId":                  CodeInvalidOrganizationid,
	"invalid page":                            CodeInvalidPage,
	"invalid pageSize":                        CodeInvalidPagesize,
	"invalid payment method":                  CodeInvalidPaymentMethod,
	"invalid payment method id":               CodeInvalidPaymentMethodID,
	"invalid price range":                     CodeInvalidPriceRange,
	"invalid priceCents":                      CodeInvalidPricecents,
	"invalid qr payload":                      CodeInvalidQRPayload,
	"invalid refresh token":                   CodeInvalidRefreshToken,
	"invalid request body":                    CodeInvalidRequestBody,
	"invalid reservation ID":                  CodeInvalidReservationID,
	"invalid reservationId: ":                 CodeInvalidReservationid,
	"invalid savedCardId":                     CodeInvalidSavedcardid,
	"invalid scope":                           CodeInvalidScope,
	"invalid seat status transition":          CodeInvalidSeatStatusTransition,
	"invalid seatId: ":                        CodeInvalidSeatid,
	"invalid slug":                            CodeInvalidSlug,
	"invalid slug (use lowercase letters/numbers/dashes)": CodeInvalidSlugUseLowercaseLettersNumbersDashes,
	"invalid sort":                                           CodeInvalidSort,
	"invalid sport":                                          CodeInvalidSport,
	"invalid sport id":                                       CodeInvalidSportID,
	"invalid sport type":                                     CodeInvalidSportType,
	"invalid sport: ":                                        CodeInvalidSport,
	"invalid sportId":                                        CodeInvalidSportid,
	"invalid startsAt format (use RFC3339)":                  CodeInvalidStartsatFormatUseRfc3339,
	"invalid status":                                         CodeInvalidStatus,
	"invalid team id":                                        CodeInvalidTeamID,
	"invalid ticket id":                                      CodeInvalidTicketID,
	"invalid ticket ID":                                      CodeInvalidTicketID,
	"invalid token":                                          CodeInvalidToken,
	"invalid venueId":                                        CodeInvalidVenueid,
	"label cannot be empty":                                  CodeLabelCannotBeEmpty,
	"label is required":                                      CodeLabelIsRequired,
	"league does not belong to sport":                        CodeLeagueDoesNotBelongToSport,
	"league does not belong to team's sport":                 CodeLeagueSportMismatch,
	"league not found":                                       CodeLeagueNotFound,
	"listing is not available":                               CodeListingIsNotAvailable,
	"listing not found":                                      CodeListingNotFound,
	"missing authentication":                                 CodeMissingAuthentication,
	"missing authorization header":                           CodeMissingAuthentication,
	"missing refresh token":                                  CodeMissingRefreshToken,
	"name cannot be empty":                                   CodeNameCannotBeEmpty,
	"name is required":                                       CodeNameIsRequired,
	"name, city, state, and capacity are required":           CodeNameCityStateAndCapacityAreRequired,
	"name, email and organization are required":              CodeNameEmailAndOrganizationAreRequired,
	"name, email, password, and cpf are required":            CodeNameEmailPasswordAndCPFAreRequired,
	"notes exceed the allowed length":                        CodeNotesExceedTheAllowedLength,
	"one or more fields exceed the allowed length":           CodeOneOrMoreFieldsExceedTheAllowedLength,
	"one or more seats are already locked":                   CodeOneOrMoreSeatsAreAlreadyLocked,
	"one or more seats are already reserved by another user": CodeOneOrMoreSeatsAreAlreadyReservedBy,
	"one or more seats are not available":                    CodeOneOrMoreSeatsAreNotAvailable,
	"only active reservations can be converted":              CodeOnlyActiveReservationsCanBeConverted,
	"only active reservations can expire":                    CodeOnlyActiveReservationsCanExpire,
	"only draft events can be published":                     CodeOnlyDraftEventsCanBePublished,
	"only on-sale events can be marked as sold out":          CodeOnlyOnSaleEventsCanBeMarkedAs,
	"only platform administrators may assign organizer role": CodeOnlyPlatformAdministratorsMayAssignOrganizerRole,
	"only valid tickets can be used":                         CodeOnlyValidTicketsCanBeUsed,
	"order does not belong to this organization":             CodeOrderDoesNotBelongToThisOrganization,
	"order is not in paid state":                             CodeOrderIsNotInPaidState,
	"order is not in pending state":                          CodeOrderIsNotInPendingState,
	"order is not pending":                                   CodeOrderIsNotPending,
	"order is not pending payment":                           CodeOrderIsNotPendingPayment,
	"order is not zero-cost":                                 CodeOrderIsNotZeroCost,
	"order must have at least one reservation":               CodeOrderMustHaveAtLeastOneReservation,
	"order not found":                                        CodeOrderNotFound,
	"order requires payment":                                 CodeOrderRequiresPayment,
	"order total must not be negative":                       CodeOrderTotalMustNotBeNegative,
	"order user ID is required":                              CodeOrderUserIDIsRequired,
	"organization is required for tenant admin metrics":      CodeOrganizationIsRequiredForTenantAdminMetrics,
	"organization name is required":                          CodeOrganizationNameIsRequired,
	"organization not found":                                 CodeOrganizationNotFound,
	"organization slug is required":                          CodeOrganizationSlugIsRequired,
	"organization slug must be between 2 and 100 characters": CodeOrganizationSlugMustBeBetween2And100,
	"organization slug must be lowercase letters, digits, and hyphens only": CodeOrganizationSlugMustBeLowercaseLettersDigitsAnd,
	"organization subscription is not configured":                           CodeOrganizationSubscriptionIsNotConfigured,
	"organizationId is required":                                            CodeOrganizationidIsRequired,
	"organizationId is required for this operation":                         CodeOrganizationidIsRequiredForThisOperation,
	"organizer lead not found":                                              CodeOrganizerLeadNotFound,
	"orgSlug is required":                                                   CodeOrgslugIsRequired,
	"password must be at least 8 characters":                                CodePasswordMustBeAtLeast8Characters,
	"payment gateway is not configured":                                     CodePaymentGatewayIsNotConfigured,
	"payment method not found":                                              CodePaymentMethodNotFound,
	"price is above the allowed cap for this seat":                          CodePriceIsAboveTheAllowedCapForThis,
	"price must be positive":                                                CodePriceMustBePositive,
	"primary order must not reference a resale listing":                     CodePrimaryOrderMustNotReferenceAResaleListing,
	"qr payload expired":                                                    CodeQRPayloadExpired,
	"qr payload signature mismatch":                                         CodeQRPayloadSignatureMismatch,
	"qr signer not configured":                                              CodeQRSignerNotConfigured,
	"qr_code is required":                                                   CodeQRCodeIsRequired,
	"resale order must not have seat reservations":                          CodeResaleOrderMustNotHaveSeatReservations,
	"resale order requires resale listing id":                               CodeResaleOrderRequiresResaleListingID,
	"reservation does not belong to this user":                              CodeReservationDoesNotBelongToThisUser,
	"reservation does not belong to you":                                    CodeReservationDoesNotBelongToYou,
	"reservation expiration is required":                                    CodeReservationExpirationIsRequired,
	"reservation expired":                                                   CodeReservationExpired,
	"reservation has expired":                                               CodeReservationHasExpired,
	"reservation is not active":                                             CodeReservationIsNotActive,
	"reservation not found":                                                 CodeReservationNotFound,
	"reservation seat ID is required":                                       CodeReservationSeatIDIsRequired,
	"reservation user ID is required":                                       CodeReservationUserIDIsRequired,
	"reservations do not belong to this organization":                       CodeReservationsDoNotBelongToThisOrganization,
	"role must be organizer or staff":                                       CodeRoleMustBeOrganizerOrStaff,
	"seat does not belong to the event":                                     CodeSeatDoesNotBelongToTheEvent,
	"seat event ID is required":                                             CodeSeatEventIDIsRequired,
	"seat is already locked by another user":                                CodeSeatIsAlreadyLockedByAnotherUser,
	"seat is not available":                                                 CodeSeatIsNotAvailable,
	"seat is not reserved":                                                  CodeSeatIsNotReserved,
	"seat number is required":                                               CodeSeatNumberIsRequired,
	"seat price must be positive":                                           CodeSeatPriceMustBePositive,
	"seat row is required":                                                  CodeSeatRowIsRequired,
	"seat section is required":                                              CodeSeatSectionIsRequired,
	"section event ID is required":                                          CodeSectionEventIDIsRequired,
	"section name is required":                                              CodeSectionNameIsRequired,
	"server misconfiguration":                                               CodeServerMisconfiguration,
	"service fee percent must be between 0 and 100":                         CodeServiceFeePercentMustBeBetween0And,
	"sport is inactive":                                                     CodeSportIsInactive,
	"sport not found":                                                       CodeSportNotFound,
	"sport not found in catalog":                                            CodeSportNotFoundInCatalog,
	"status or notes is required":                                           CodeStatusOrNotesIsRequired,
	"streaming not supported":                                               CodeStreamingNotSupported,
	"subscription does not allow this action":                               CodeSubscriptionDoesNotAllowThisAction,
	"subscription is not configured":                                        CodeSubscriptionIsNotConfigured,
	"team not found":                                                        CodeTeamNotFound,
	"ticket already has an active resale listing":                           CodeTicketAlreadyHasAnActiveResaleListing,
	"ticket already used":                                                   CodeTicketAlreadyUsed,
	"ticket belongs to a different event":                                   CodeTicketWrongEvent,
	"ticket event ID is required":                                           CodeTicketEventIDIsRequired,
	"ticket holder user ID is required":                                     CodeTicketHolderUserIDIsRequired,
	"ticket is cancelled":                                                   CodeTicketIsCancelled,
	"ticket is not eligible for resale":                                     CodeTicketIsNotEligibleForResale,
	"ticket is not valid":                                                   CodeTicketIsNotValid,
	"ticket not found":                                                      CodeTicketNotFound,
	"ticket not owned by user":                                              CodeTicketNotOwnedByUser,
	"ticket order ID is required":                                           CodeTicketOrderIDIsRequired,
	"ticket seat ID is required":                                            CodeTicketSeatIDIsRequired,
	"token and password are required":                                       CodeTokenAndPasswordAreRequired,
	"token has expired":                                                     CodeTokenHasExpired,
	"token not found or expired":                                            CodeTokenNotFoundOrExpired,
	"user CPF hash is required":                                             CodeUserCPFHashIsRequired,
	"user email is required":                                                CodeUserEmailIsRequired,
	"user has reached the maximum number of payment methods":                CodeUserHasReachedTheMaximumNumberOfPayment,
	"user name is required":                                                 CodeUserNameIsRequired,
	"user not found":                                                        CodeUserNotFound,
	"user password hash is required":                                        CodeUserPasswordHashIsRequired,
	"venue capacity must be positive":                                       CodeVenueCapacityMustBePositive,
	"venue city is required":                                                CodeVenueCityIsRequired,
	"venue name is required":                                                CodeVenueNameIsRequired,
	"venue not found":                                                       CodeVenueNotFound,
	"venue not in scope":                                                    CodeVenueNotInScope,
	"venue organization ID is required":                                     CodeVenueOrganizationIDIsRequired,
	"venue state is required":                                               CodeVenueStateIsRequired,
	"venue state must be 2 characters (UF)":                                 CodeVenueStateMustBe2CharactersUf,
}

// prefixRegistry covers call sites that append a runtime value to the message,
// where an exact lookup can never match. Ordered longest prefix first.
var prefixRegistry = []struct {
	Prefix string
	Code   Code
}{
	{"invalid reservationId: ", CodeInvalidReservationid},
	{"invalid seatId: ", CodeInvalidSeatid},
	{"invalid sport: ", CodeInvalidSport},
	{"invalid ", CodeFieldInvalid},
}

// For resolves a message to its stable code, falling back to the generic code
// for the HTTP status when the message carries no actionable detail.
func For(msg string, status int) Code {
	if code, ok := registry[msg]; ok {
		return code
	}
	for _, entry := range prefixRegistry {
		if strings.HasPrefix(msg, entry.Prefix) {
			return entry.Code
		}
	}
	return GenericForStatus(status)
}

// Registry exposes a copy of the message-to-code table for tests and tooling.
func Registry() map[string]Code {
	out := make(map[string]Code, len(registry))
	for msg, code := range registry {
		out[msg] = code
	}
	return out
}
