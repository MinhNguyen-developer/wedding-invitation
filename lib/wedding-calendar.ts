import { weddingContent } from "./wedding-content";

const title = `Lễ cưới ${weddingContent.coupleNames}`;
const timeZone = "Asia/Ho_Chi_Minh";
const start = new Date(weddingContent.countdownTarget);
// The invitation only specifies a start time. Use an editable three-hour slot.
const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
const location = `${weddingContent.venueHall}, ${weddingContent.venueName}, ${weddingContent.venueAddress}`;
const description = `Chỉ đường: ${weddingContent.venueMapUrl}`;

function toCalendarDate(date: Date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

const googleCalendar = new URL("https://calendar.google.com/calendar/render");
googleCalendar.search = new URLSearchParams({
  action: "TEMPLATE",
  text: title,
  dates: `${toCalendarDate(start)}/${toCalendarDate(end)}`,
  ctz: timeZone,
  location,
  details: description,
}).toString();
export function getWeddingCalendarLink(userAgent: string) {
  const appleMobile = /\b(?:iPhone|iPad|iPod)\b/i.test(userAgent);
  if (appleMobile || /\bMacintosh\b/i.test(userAgent)) {
    return {
      href: "/lich-cuoi.ics",
      label: "Lịch",
      external: false,
      autoOpen: appleMobile,
    };
  }

  return {
    href: googleCalendar.href,
    label: "Google Calendar",
    external: true,
    autoOpen: /\bAndroid\b/i.test(userAgent),
  };
}

function escapeCalendarText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/[,;]/g, "\\$&");
}

function foldCalendarLine(line: string) {
  const encoder = new TextEncoder();
  let folded = "";
  let bytes = 0;

  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += character;
    bytes += size;
  }

  return folded;
}

export function createWeddingCalendar() {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Minh & Ha//Wedding Invitation//VI",
    "BEGIN:VEVENT",
    "UID:le-cuoi@minhhawedding.online",
    `DTSTAMP:${toCalendarDate(new Date())}`,
    `DTSTART:${toCalendarDate(start)}`,
    `DTEND:${toCalendarDate(end)}`,
    `SUMMARY:${escapeCalendarText(title)}`,
    `LOCATION:${escapeCalendarText(location)}`,
    `DESCRIPTION:${escapeCalendarText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(foldCalendarLine)
    .join("\r\n");
}
