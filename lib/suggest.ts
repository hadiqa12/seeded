import caTable from "../data/ca-fsa-frost.json";
import usTable from "../data/us-zip-frost.json";
import type { Country } from "./types";

type CompactRow = [string, string, ...unknown[]];

export type LocationSuggestion = {
  label: string;
  code: string;
  country: Country;
  kind: "city" | "zip" | "postal";
};

type CityRecord = {
  name: string;
  region: string;
  country: Country;
  code: string;
  search: string;
  count: number;
};

const usFrost = usTable as Record<string, CompactRow>;
const caFrost = caTable as Record<string, CompactRow>;

function shortPlaceName(name: string): string {
  return name.replace(/\s*\(.*\)$/, "").trim();
}

function cityLabel(name: string, region: string): string {
  return region ? `${name}, ${region}` : name;
}

function buildCityIndex(): CityRecord[] {
  const cities = new Map<string, CityRecord>();

  for (const [code, row] of Object.entries(usFrost)) {
    const name = row[0];
    const region = row[1];
    const key = `US:${name.toLowerCase()}|${region.toLowerCase()}`;
    const existing = cities.get(key);
    if (!existing) {
      cities.set(key, {
        name,
        region,
        country: "US",
        code,
        search: `${name} ${region}`.toLowerCase(),
        count: 1,
      });
    } else {
      existing.count += 1;
      if (code < existing.code) existing.code = code;
    }
  }

  for (const [code, row] of Object.entries(caFrost)) {
    const name = shortPlaceName(row[0]);
    const region = row[1];
    const key = `CA:${name.toLowerCase()}|${region.toLowerCase()}`;
    const existing = cities.get(key);
    if (!existing) {
      cities.set(key, {
        name,
        region,
        country: "CA",
        code,
        search: `${name} ${row[0]} ${region}`.toLowerCase(),
        count: 1,
      });
    } else {
      existing.count += 1;
      if (code < existing.code) existing.code = code;
    }
  }

  return [...cities.values()];
}

const cityIndex = buildCityIndex();

function includesQuery(value: string, query: string): boolean {
  return value.toLowerCase().includes(query);
}

export function suggestLocations(raw: string, limit = 8): LocationSuggestion[] {
  const query = raw.trim().toLowerCase();
  if (query.length < 1) return [];

  const suggestions: LocationSuggestion[] = [];
  const seen = new Set<string>();

  function add(suggestion: LocationSuggestion) {
    const key = `${suggestion.kind}:${suggestion.code}:${suggestion.label}`;
    if (seen.has(key) || suggestions.length >= limit) return;
    seen.add(key);
    suggestions.push(suggestion);
  }

  if (/^\d+$/.test(query)) {
    const zipMatches = Object.entries(usFrost)
      .filter(([code]) => code.startsWith(query))
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, limit);
    for (const [code, row] of zipMatches) {
      add({
        label: `${code} · ${cityLabel(row[0], row[1])}`,
        code,
        country: "US",
        kind: "zip",
      });
    }
    return suggestions;
  }

  const postalQuery = query.replace(/\s+/g, "").toUpperCase();
  if (/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]?/i.test(postalQuery) && /[A-Z]/i.test(query[0] ?? "")) {
    for (const [code, row] of Object.entries(caFrost)) {
      if (!code.startsWith(postalQuery.slice(0, 3))) continue;
      add({
        label: `${code} · ${cityLabel(shortPlaceName(row[0]), row[1])}`,
        code,
        country: "CA",
        kind: "postal",
      });
      if (suggestions.length >= limit) return suggestions;
    }
    if (suggestions.length) return suggestions;
  }

  if (query.length < 2) return suggestions;

  const ranked = cityIndex
    .filter((city) => includesQuery(city.search, query))
    .sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aStarts = aName.startsWith(query) ? 0 : 1;
      const bStarts = bName.startsWith(query) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      const aExact = aName === query ? 0 : 1;
      const bExact = bName === query ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      if (a.count !== b.count) return b.count - a.count;
      if (aName.length !== bName.length) return aName.length - bName.length;
      return cityLabel(a.name, a.region).localeCompare(cityLabel(b.name, b.region));
    });

  if (query.length >= 4) {
    const wordMatches = ranked.filter((city) =>
      city.search.split(/[^a-z0-9]+/).includes(query),
    );
    const byRegion = new Map<string, CityRecord[]>();
    for (const city of wordMatches) {
      const key = `${city.country}:${city.region}`;
      const list = byRegion.get(key) ?? [];
      list.push(city);
      byRegion.set(key, list);
    }
    for (const cities of byRegion.values()) {
      if (cities.length < 2) continue;
      if (cities.some((city) => city.name.toLowerCase() === query)) continue;
      const titled = query.replace(/\b\w/g, (letter) => letter.toUpperCase());
      const representative =
        cities.find((city) => city.name.toLowerCase() === `downtown ${query}`) ??
        cities.find((city) => city.name.toLowerCase().endsWith(` ${query}`)) ??
        cities[0]!;
      add({
        label: cityLabel(titled, representative.region),
        code: representative.code,
        country: representative.country,
        kind: "city",
      });
    }
  }

  for (const city of ranked) {
    add({
      label: cityLabel(city.name, city.region),
      code: city.code,
      country: city.country,
      kind: "city",
    });
    if (suggestions.length >= limit) return suggestions;
  }

  return suggestions;
}

export function resolveCityName(raw: string): LocationSuggestion | null {
  const query = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (query.length < 2) return null;

  const exact = cityIndex.filter((city) => {
    const label = cityLabel(city.name, city.region).toLowerCase();
    return city.name.toLowerCase() === query || label === query;
  });
  if (exact.length === 1) {
    const city = exact[0]!;
    return {
      label: cityLabel(city.name, city.region),
      code: city.code,
      country: city.country,
      kind: "city",
    };
  }

  const included = cityIndex.filter((city) => includesQuery(city.search, query));
  const regions = new Set(included.map((city) => `${city.country}:${city.region}`));
  if (included.length > 0 && regions.size === 1) {
    const city = included[0]!;
    const titled = raw.trim().replace(/\b\w/g, (letter) => letter.toUpperCase());
    return {
      label: cityLabel(titled, city.region),
      code: city.code,
      country: city.country,
      kind: "city",
    };
  }

  return null;
}
