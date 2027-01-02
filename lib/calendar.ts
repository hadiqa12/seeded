import plantsFile from "../data/plants.json";
import windowsFile from "../data/species-windows.json";
import { addDays, compareIso, daysBetween, seasonForDate } from "./dates";
import { windowLabel } from "./format";
import { lookupHardinessZone } from "./zone";
import type {
  CalendarPlant,
  CalendarResult,
  ComputedWindow,
  FrostRecord,
  LocationMatch,
  Plant,
  PlantStatus,
  SpeciesWindow,
  WindowKind,
  WindowStatus,
} from "./types";

const plants = plantsFile.plants as Plant[];
const speciesWindows = windowsFile as Record<string, SpeciesWindow>;
const WINDOW_ORDER: WindowKind[] = ["indoorStart", "directSow", "transplant"];

function windowStatus(today: string, start: string, end: string): WindowStatus {
  if (compareIso(today, start) < 0) return "upcoming";
  if (compareIso(today, end) > 0) return "past";
  return "open";
}

function plantStatus(windows: ComputedWindow[], tooShort: boolean): PlantStatus {
  if (tooShort) return "too-short";
  if (windows.length === 0) return "none";
  if (windows.some((window) => window.status === "open")) return "open";
  if (windows.some((window) => window.status === "upcoming")) return "upcoming";
  return "past";
}

function computePlant(
  plant: Plant,
  today: string,
  lastSpringFrostDate: string | null,
  firstFallFrostDate: string | null,
): CalendarPlant {
  const species = speciesWindows[plant.scientificName];
  const events = species?.events ?? {};
  const kinds = WINDOW_ORDER.filter((kind) => events[kind]);

  if (!lastSpringFrostDate || !firstFallFrostDate) {
    return {
      ...plant,
      windowStatus: species?.status ?? "none",
      source: species?.source ?? null,
      windowNotes: species?.notes,
      frostSensitive: Boolean(species?.frostSensitive),
      plantStatus: kinds.length ? "none" : "none",
      windows: [],
    };
  }

  const windows: ComputedWindow[] = kinds.map((kind) => {
    const event = events[kind]!;
    const start = addDays(lastSpringFrostDate, event.startOffsetDays);
    const end = addDays(lastSpringFrostDate, event.endOffsetDays);
    return {
      kind,
      label: windowLabel(kind),
      start,
      end,
      status: windowStatus(today, start, end),
    };
  });

  const outdoor = windows.filter((window) => window.kind !== "indoorStart");
  const tooShort =
    Boolean(species?.frostSensitive) &&
    outdoor.length > 0 &&
    outdoor.every((window) => compareIso(window.start, firstFallFrostDate) > 0);

  return {
    ...plant,
    windowStatus: species?.status ?? "none",
    source: species?.source ?? null,
    windowNotes: species?.notes,
    frostSensitive: Boolean(species?.frostSensitive),
    plantStatus: plantStatus(windows, tooShort),
    windows: tooShort ? [] : windows,
  };
}

export function plantFrostSensitive(scientificName: string): boolean {
  return Boolean(speciesWindows[scientificName]?.frostSensitive);
}

export function buildCalendar(match: LocationMatch, today: string): CalendarResult {
  const { frost } = match;
  const frostAvailable = Boolean(frost.lastSpringFrost && frost.firstFallFrost);
  const season = frostAvailable
    ? seasonForDate(today, frost.lastSpringFrost!, frost.firstFallFrost!)
    : null;

  return {
    country: match.country,
    input: match.input,
    lookupCode: match.lookupCode,
    placeName: frost.placeName,
    region: frost.region,
    hardinessZone: lookupHardinessZone(match.country, match.lookupCode),
    today,
    lastSpringFrost: frost.lastSpringFrost,
    firstFallFrost: frost.firstFallFrost,
    lastSpringFrostDate: season?.lastSpringFrostDate ?? null,
    firstFallFrostDate: season?.firstFallFrostDate ?? null,
    stationName: frost.stationName,
    stationDistanceKm: frost.stationDistanceKm,
    frostAvailable,
    seasonYear: season?.seasonYear ?? null,
    seasonLengthDays:
      season?.lastSpringFrostDate && season.firstFallFrostDate
        ? daysBetween(season.lastSpringFrostDate, season.firstFallFrostDate)
        : null,
    plants: plants.map((plant) =>
      computePlant(
        plant,
        today,
        season?.lastSpringFrostDate ?? null,
        season?.firstFallFrostDate ?? null,
      ),
    ),
  };
}

export function findPlant(id: string): Plant | undefined {
  return plants.find((plant) => plant.id === id);
}

export function calendarPlant(result: CalendarResult, id: string): CalendarPlant | undefined {
  return result.plants.find((plant) => plant.id === id);
}

export const plantCount = plants.length;
