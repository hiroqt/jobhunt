/**
 * The API returns UTC timestamps, sometimes without a zone suffix. `new Date()`
 * would read those as local time and be off by the user's UTC offset, so every
 * server timestamp goes through here.
 */
export function parseServerDate(iso?: string | null): Date | null {
  if (!iso) return null;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const d = new Date(hasZone ? iso : `${iso}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
