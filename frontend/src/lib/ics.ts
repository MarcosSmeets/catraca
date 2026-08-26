function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function formatIcsDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return (
    d.getUTCFullYear().toString() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}

function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export interface IcsEvent {
  uid: string;
  title: string;
  description?: string;
  location?: string;
  start: string | Date;
  end?: string | Date;
  url?: string;
}

export function buildIcs(event: IcsEvent): string {
  const start = formatIcsDate(event.start);
  const endDate =
    event.end ??
    new Date((typeof event.start === "string" ? new Date(event.start) : event.start).getTime() + 3 * 60 * 60 * 1000);
  const end = formatIcsDate(endDate);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    // PRODID is an iCalendar protocol identifier, not user-facing copy.
    "PRODID:-//Catraca//Ticket//EN",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeText(event.title)}`,
  ];
  if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
  if (event.url) lines.push(`URL:${event.url}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}

/**
 * Saves the event as a calendar file. `filename` is user-visible, so callers
 * pass the localized name from the message catalog rather than relying on a
 * default in one language.
 */
export function downloadIcs(event: IcsEvent, filename: string) {
  const ics = buildIcs(event);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
