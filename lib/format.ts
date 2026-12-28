import type { Country, PlantStatus, WindowKind, WindowStatus } from "./types";
import { parseIsoDate } from "./dates";

const WINDOW_LABELS: Record<WindowKind, string> = {
  indoorStart: "Indoor Start",
  directSow: "Direct Sow",
  transplant: "Transplant",
};

const PLANT_STATUS_LABELS: Record<PlantStatus, string> = {
  open: "Open now",
  upcoming: "Upcoming",
  past: "Past",
  none: "No window yet",
  "too-short": "Season too short",
};

export function windowLabel(kind: WindowKind): string {
  return WINDOW_LABELS[kind];
}

export function plantStatusLabel(status: PlantStatus): string {
  return PLANT_STATUS_LABELS[status];
}

export function windowStatusLabel(status: WindowStatus): string {
  if (status === "open") return "Open now";
  if (status === "upcoming") return "Upcoming";
  return "Past";
}

export function frostLabel(frostSensitive: boolean): string {
  return frostSensitive ? "Frost-sensitive" : "Frost-tolerant";
}

export function formatPlace(placeName: string, region: string): string {
  return region ? `${placeName}, ${region}` : placeName;
}

function localeFor(country: Country): string {
  return country === "CA" ? "en-CA" : "en-US";
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatLongDate(isoDate: string, country: Country): string {
  return new Intl.DateTimeFormat(localeFor(country), {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseIsoDate(isoDate));
}

export function formatShortDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return `${SHORT_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function formatMonthDay(monthDay: string, country: Country): string {
  return new Intl.DateTimeFormat(localeFor(country), {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(parseIsoDate(`2024-${monthDay}`));
}

export function formatWindowRange(start: string, end: string, country: Country): string {
  if (start === end) return formatLongDate(start, country);
  return `${formatLongDate(start, country)} – ${formatLongDate(end, country)}`;
}

export function formatShortWindowRange(start: string, end: string): string {
  if (start === end) return formatShortDate(start);
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}
