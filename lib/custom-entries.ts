export const CUSTOM_ENTRIES_KEY = "seeded-custom-entries";
export const CUSTOM_ENTRY_MAX = 120;
export const CUSTOM_CHANGE_EVENT = "seeded-custom-changed";

export type CustomEntry = {
  id: string;
  plant: string;
  scientificName?: string;
};

export type CustomEntryStore = Record<string, Record<string, CustomEntry[]>>;

export function sanitizeCustomText(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, CUSTOM_ENTRY_MAX);
}

function isCustomEntry(value: unknown): value is CustomEntry | { id: string; text: string } {
  if (!value || typeof value !== "object") return false;
  const entry = value as { id?: unknown; plant?: unknown; text?: unknown; scientificName?: unknown };
  if (typeof entry.id !== "string") return false;
  if (typeof entry.plant === "string" && entry.plant.length > 0) return true;
  return typeof entry.text === "string" && entry.text.length > 0;
}

function normalizeEntry(value: CustomEntry | { id: string; text: string; scientificName?: string }): CustomEntry | null {
  const plant = sanitizeCustomText("plant" in value && value.plant ? value.plant : "text" in value ? value.text : "");
  if (!plant) return null;
  const scientificName =
    "scientificName" in value && value.scientificName
      ? sanitizeCustomText(value.scientificName)
      : "";
  return scientificName ? { id: value.id, plant, scientificName } : { id: value.id, plant };
}

export function parseCustomStore(raw: string | null): CustomEntryStore {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const store: CustomEntryStore = {};
    for (const [location, dates] of Object.entries(parsed as Record<string, unknown>)) {
      if (!dates || typeof dates !== "object" || Array.isArray(dates)) continue;
      const locationDates: Record<string, CustomEntry[]> = {};
      for (const [date, entries] of Object.entries(dates as Record<string, unknown>)) {
        if (!Array.isArray(entries)) continue;
        const clean = entries.filter(isCustomEntry).map(normalizeEntry).filter((entry): entry is CustomEntry => Boolean(entry));
        if (clean.length) locationDates[date] = clean;
      }
      if (Object.keys(locationDates).length) store[location] = locationDates;
    }
    return store;
  } catch {
    return {};
  }
}

export function entriesForDate(
  store: CustomEntryStore,
  location: string,
  date: string,
): CustomEntry[] {
  return store[location]?.[date] ?? [];
}

export function datesWithEntries(store: CustomEntryStore, location: string): string[] {
  return Object.keys(store[location] ?? {});
}

export function addCustomEntry(
  store: CustomEntryStore,
  location: string,
  date: string,
  plant: string,
  id: string,
  scientificName?: string,
): CustomEntryStore {
  const cleanPlant = sanitizeCustomText(plant);
  if (!cleanPlant) return store;
  const cleanScientific = scientificName ? sanitizeCustomText(scientificName) : "";
  const entry: CustomEntry = cleanScientific
    ? { id, plant: cleanPlant, scientificName: cleanScientific }
    : { id, plant: cleanPlant };
  const next: CustomEntryStore = {
    ...store,
    [location]: {
      ...(store[location] ?? {}),
      [date]: [...entriesForDate(store, location, date), entry],
    },
  };
  return next;
}

export function removeCustomEntry(
  store: CustomEntryStore,
  location: string,
  date: string,
  id: string,
): CustomEntryStore {
  const remaining = entriesForDate(store, location, date).filter((entry) => entry.id !== id);
  const locationDates = { ...(store[location] ?? {}) };
  if (remaining.length) locationDates[date] = remaining;
  else delete locationDates[date];
  const next = { ...store };
  if (Object.keys(locationDates).length) next[location] = locationDates;
  else delete next[location];
  return next;
}
