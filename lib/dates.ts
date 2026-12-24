/** Calendar dates as YYYY-MM-DD strings, handled in UTC so no zone can shift them. */
export const isDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const monthOf = (date: string) => Number(date.slice(5, 7));

export function formatDate(date: string, withYear = true): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });
}

/** How far off a date is, in words. */
export function countdown(date: string): string {
  const days = Math.round((Date.parse(date) - Date.parse(today())) / 86_400_000);
  if (days < 0) return days === -1 ? "Start date was yesterday" : `Start date was ${-days} days ago`;
  if (days === 0) return "Starts today";
  if (days === 1) return "Starts tomorrow";
  return days < 60 ? `Starts in ${days} days` : `Starts in ${Math.round(days / 30.4)} months`;
}

export const today = () => new Date().toISOString().slice(0, 10);

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
