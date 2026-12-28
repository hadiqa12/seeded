const MONTH_DAY = /^(\d{2})-(\d{2})$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = parseIsoDate(value);
  return formatIsoDate(date) === value;
}

export function parseIsoDate(value: string): Date {
  const match = value.match(ISO_DATE);
  if (!match) {
    throw new Error(`Invalid date: ${value}`);
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

export function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return formatIsoDate(date);
}

export function compareIso(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function daysBetween(start: string, end: string): number {
  return Math.round((parseIsoDate(end).getTime() - parseIsoDate(start).getTime()) / 86_400_000);
}

export function dateFromMonthDay(year: number, monthDay: string): string {
  const match = monthDay.match(MONTH_DAY);
  if (!match) {
    throw new Error(`Invalid month-day: ${monthDay}`);
  }
  return `${year}-${match[1]}-${match[2]}`;
}

export function utcToday(): string {
  return formatIsoDate(new Date());
}

export function seasonBounds(
  year: number,
  lastSpringFrost: string,
  firstFallFrost: string,
): { lastSpringFrostDate: string; firstFallFrostDate: string } {
  const lastSpringFrostDate = dateFromMonthDay(year, lastSpringFrost);
  let firstFallFrostDate = dateFromMonthDay(year, firstFallFrost);
  if (firstFallFrostDate <= lastSpringFrostDate) {
    firstFallFrostDate = dateFromMonthDay(year + 1, firstFallFrost);
  }
  return { lastSpringFrostDate, firstFallFrostDate };
}

export function seasonForDate(
  today: string,
  lastSpringFrost: string,
  firstFallFrost: string,
): { seasonYear: number; lastSpringFrostDate: string; firstFallFrostDate: string } {
  const year = Number(today.slice(0, 4));
  const previous = seasonBounds(year - 1, lastSpringFrost, firstFallFrost);
  if (today <= previous.firstFallFrostDate) {
    return { seasonYear: year - 1, ...previous };
  }
  const current = seasonBounds(year, lastSpringFrost, firstFallFrost);
  if (today <= current.firstFallFrostDate) {
    return { seasonYear: year, ...current };
  }
  const next = seasonBounds(year + 1, lastSpringFrost, firstFallFrost);
  return { seasonYear: year + 1, ...next };
}
