export const TZ = "Europe/Athens";
export const HORIZON_DAYS = 60;
export const LEAD_MS = 2 * 60 * 60 * 1000;
export const SLOT_MIN = 30;

export interface Interval {
  start: number;
  end: number;
}

function tzOffsetMs(utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** Athens wall-clock date ("YYYY-MM-DD") + time ("HH:mm") -> UTC ms */
export function athensToUtc(date: string, time: string): number {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const [hh, mm] = time.split(":").map(Number) as [number, number];
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let ts = guess - tzOffsetMs(guess);
  ts = guess - tzOffsetMs(ts);
  return ts;
}

export function athensDateStr(utcMs: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(utcMs),
  );
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

/** 0 = Sunday ... 6 = Saturday */
export function weekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** All allowed start times for a date: Mon–Fri 15:00–19:00, Sat–Sun 10:00–19:00 (inclusive), 30' grid. */
export function startTimesForDate(date: string): string[] {
  const wd = weekday(date);
  const from = wd === 0 || wd === 6 ? 10 * 60 : 15 * 60;
  const to = 19 * 60;
  const out: string[] = [];
  for (let t = from; t <= to; t += SLOT_MIN) out.push(fmt(t));
  return out;
}

export function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && a.end > b.start;
}

export function isWithinHorizon(date: string, nowMs: number) {
  const today = athensDateStr(nowMs);
  return date >= today && date <= addDays(today, HORIZON_DAYS);
}

export function isStartAvailable(date: string, time: string, durationMin: number, busy: Interval[], nowMs: number) {
  if (!isWithinHorizon(date, nowMs)) return false;
  if (!startTimesForDate(date).includes(time)) return false;
  const start = athensToUtc(date, time);
  if (start < nowMs + LEAD_MS) return false;
  const iv = { start, end: start + durationMin * 60000 };
  return !busy.some((b) => overlaps(iv, b));
}

export function availableStarts(date: string, durationMin: number, busy: Interval[], nowMs: number) {
  return startTimesForDate(date).filter((t) => isStartAvailable(date, t, durationMin, busy, nowMs));
}
