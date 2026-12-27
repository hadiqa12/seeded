import { compareIso, parseIsoDate } from "./dates";
import type { CalendarPlant, CalendarResult, WindowKind } from "./types";

export type DaySowing = {
  plantId: string;
  displayName: string;
  scientificName: string;
  kind: WindowKind;
  label: string;
  draft: boolean;
};

export type MonthCell = {
  date: string | null;
  day: number | null;
  sowings: DaySowing[];
  isToday: boolean;
  isLastSpringFrost: boolean;
  isFirstFallFrost: boolean;
};

const MONTH_PARAM = /^(\d{4})-(\d{2})$/;

export function isMonthParam(value: string): boolean {
  if (!MONTH_PARAM.test(value)) return false;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12;
}

export function monthFromDate(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5, 7)) - 1 + delta;
  const date = new Date(Date.UTC(year, monthIndex, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function formatMonthTitle(month: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseIsoDate(`${month}-01`));
}

export function weekdayLabels(weekStartsOn: 0 | 1): string[] {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return weekStartsOn === 1 ? [...labels.slice(1), labels[0]] : labels;
}

function sowingsOnDate(plants: CalendarPlant[], date: string): DaySowing[] {
  const sowings: DaySowing[] = [];
  for (const plant of plants) {
    for (const window of plant.windows) {
      if (compareIso(date, window.start) >= 0 && compareIso(date, window.end) <= 0) {
        sowings.push({
          plantId: plant.id,
          displayName: plant.displayName,
          scientificName: plant.scientificName,
          kind: window.kind,
          label: window.label,
          draft: plant.windowStatus === "draft",
        });
      }
    }
  }
  return sowings;
}

export function buildMonthGrid(
  calendar: CalendarResult,
  month: string,
  weekStartsOn: 0 | 1,
): MonthCell[] {
  const first = parseIsoDate(`${month}-01`);
  const startWeekday = first.getUTCDay();
  const leading = (startWeekday - weekStartsOn + 7) % 7;
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: MonthCell[] = [];

  for (let i = 0; i < leading; i += 1) {
    cells.push({
      date: null,
      day: null,
      sowings: [],
      isToday: false,
      isLastSpringFrost: false,
      isFirstFallFrost: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    cells.push({
      date,
      day,
      sowings: calendar.frostAvailable ? sowingsOnDate(calendar.plants, date) : [],
      isToday: date === calendar.today,
      isLastSpringFrost: date === calendar.lastSpringFrostDate,
      isFirstFallFrost: date === calendar.firstFallFrostDate,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      date: null,
      day: null,
      sowings: [],
      isToday: false,
      isLastSpringFrost: false,
      isFirstFallFrost: false,
    });
  }

  return cells;
}

export function defaultSelectedDay(calendar: CalendarResult, month: string, requested?: string): string {
  if (requested && requested.startsWith(month) && requested.length === 10) {
    return requested;
  }
  if (calendar.today.startsWith(month)) {
    return calendar.today;
  }
  const firstSowing = calendar.plants
    .flatMap((plant) => plant.windows)
    .map((window) => window.start)
    .filter((date) => date.startsWith(month))
    .sort()[0];
  return firstSowing ?? `${month}-01`;
}

export function sowingsForDay(calendar: CalendarResult, date: string): DaySowing[] {
  return calendar.frostAvailable ? sowingsOnDate(calendar.plants, date) : [];
}
