/** Day, month and year in the ministry's time zone; the month is a number so we name it ourselves. */
const DATE_PARTS = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "Africa/Lagos",
});
/** Three letters for every month (en-GB's own "short" month is "Sept" in current ICU). */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** One decimal place, without a trailing ".0". */
function oneDecimal(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

/** "1 view", "529 views", "1.8K views", "1.3M views". */
export function formatViews(n: number): string {
  if (n === 1) return "1 view";
  if (n >= 1_000_000) return `${oneDecimal(n / 1_000_000)}M views`;
  if (n >= 1_000) return `${oneDecimal(n / 1_000)}K views`;
  return `${n} views`;
}

/** "20 Nov 2026", in the ministry's time zone. */
export function formatDate(iso: string): string {
  const parts = DATE_PARTS.formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${Number(part("day"))} ${MONTHS[Number(part("month")) - 1]} ${part("year")}`;
}

/** "42 min" or "1 hr 04 min", rounded to whole minutes (at least 1). */
export function formatDuration(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} hr ${String(minutes % 60).padStart(2, "0")} min`;
}

/** "26:14" or "1:04:10". NaN and negative values read as 0. */
export function formatClock(seconds: number): string {
  const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
