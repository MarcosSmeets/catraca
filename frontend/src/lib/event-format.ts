import type { Event } from "./mock-data";

/**
 * An event with no opponent — a road race, a meet, a one-off exhibition.
 *
 * The field is optional on the type because a response cached before the API
 * exposed it has no value; a missing value means the historical shape, a match.
 */
export function isSingleEvent(event: Pick<Event, "format">): boolean {
  return event.format === "SINGLE";
}

/** Tickets sold by category and quantity rather than by picking a seat. */
export function isGeneralAdmission(event: Pick<Event, "seatingMode">): boolean {
  return event.seatingMode === "GENERAL";
}

/**
 * The line that identifies the event wherever a card, a hero, or a ticket needs
 * one: the two sides for a match, the title on its own for everything else.
 */
export function eventHeadline(
  event: Pick<Event, "format" | "title" | "homeTeam" | "awayTeam">,
  separator = "vs"
): string {
  if (isSingleEvent(event) || !event.homeTeam || !event.awayTeam) {
    return event.title;
  }
  return `${event.homeTeam} ${separator} ${event.awayTeam}`;
}
