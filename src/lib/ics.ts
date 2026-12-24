/** iCalendar (RFC 5545) for a daily study reminder. Used by the browser and by /api/calendar. */
export interface ReminderEvent {
  /** "HH:MM" in the phone's local time. */
  time: string;
  minutes: number;
  /** First day, "YYYYMMDD". */
  start: string;
  url: string;
}

export const REMINDER_TITLE = "📚 Học tiếng Anh - English Studio";

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Content lines are limited to 75 octets; continuation lines start with a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      out += "\r\n ";
      size = 1;
    }
    out += char;
    size += bytes;
  }
  return out;
}

export function buildIcs({ time, minutes, start, url }: ReminderEvent): string {
  // No "Z" or TZID: a floating time rings at this clock time wherever the phone is.
  const dtstart = `${start}T${time.replace(":", "")}00`;
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//English Studio//Daily Reminder//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:daily-study@english-studio",
    `DTSTAMP:${stamp}`,
    `SEQUENCE:${Math.floor(Date.now() / 60_000)}`,
    `DTSTART:${dtstart}`,
    `DURATION:PT${minutes}M`,
    "RRULE:FREQ=DAILY",
    `SUMMARY:${escapeText(REMINDER_TITLE)}`,
    `DESCRIPTION:${escapeText(`Đến giờ học ${minutes} phút rồi! Mở app: ${url}`)}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(REMINDER_TITLE)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}

export function googleCalendarUrl({ time, minutes, start, url }: ReminderEvent): string {
  const [h, m] = time.split(":").map(Number);
  const end = new Date(Number(start.slice(0, 4)), Number(start.slice(4, 6)) - 1, Number(start.slice(6)), h, m + minutes);
  const pad = (n: number) => String(n).padStart(2, "0");
  const endText = `${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: REMINDER_TITLE,
    dates: `${start}T${time.replace(":", "")}00/${endText}`,
    details: url,
    recur: "RRULE:FREQ=DAILY",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
