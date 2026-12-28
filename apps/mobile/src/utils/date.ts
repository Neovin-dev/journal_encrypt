const LOCALE = "en-GB";

/** True when both dates fall on the same calendar day, whatever the time. */
export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date, yesterday);
}

/**
 * "time" gives "19:20".
 * "day" gives "TODAY", "YESTERDAY", "25 DEC", or "25 DEC 2025" for another year.
 */
export function formatDate(date: Date, type: "time" | "day"): string {
  if (type === "time") {
    return date.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
  }

  if (isToday(date)) return "TODAY";
  if (isYesterday(date)) return "YESTERDAY";

  const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  if (date.getFullYear() !== new Date().getFullYear()) options.year = "numeric";
  return date.toLocaleDateString(LOCALE, options).toUpperCase();
}
