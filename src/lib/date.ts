/** Local-time YYYY-MM-DD (toISOString would shift the day for users east of UTC). */
export function dayKey(date: Date = new Date()): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDays(days: number, from: Date = new Date()): Date {
  const next = new Date(from);
  next.setDate(next.getDate() + days);
  return next;
}
