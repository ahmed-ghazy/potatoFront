/**
 * Date helpers that avoid the timezone foot-gun where
 * `new Date(value).toISOString().slice(0, 10)` returns the wrong day
 * for positive-offset timezones (e.g. Egypt UTC+2/+3).
 */

/** Today in the user's local timezone as `YYYY-MM-DD` (suitable for <input type="date">). */
export function todayLocal(): string {
  return formatLocal(new Date());
}

/**
 * Convert a backend date value (ISO string or Date) into `YYYY-MM-DD`
 * using the user's local timezone. Strings are sliced directly so a
 * value like `"2026-05-15T00:00:00"` keeps its calendar day regardless
 * of the viewer's offset.
 */
export function toDateInputValue(value: string | Date | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'string') {
    return value.length >= 10 ? value.substring(0, 10) : value;
  }
  return formatLocal(value);
}

function formatLocal(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
