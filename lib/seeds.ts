import plantsFile from "../data/plants.json";
import type { Plant } from "./types";

const plants = plantsFile.plants as Plant[];

export type SeedRequest = {
  plant: string;
  scientificName?: string;
};

export type SeedMatch = {
  request: SeedRequest;
  plants: Plant[];
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function commonName(displayName: string): string {
  return displayName.split(",")[0]?.trim() ?? displayName;
}

export function parseSeedList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function matchSeed(request: SeedRequest): SeedMatch {
  const plantQuery = normalize(request.plant);
  const scientificQuery = request.scientificName ? normalize(request.scientificName) : "";
  if (!plantQuery) return { request, plants: [] };

  const exact = plants.filter((plant) => normalize(plant.displayName) === plantQuery);
  if (exact.length) return { request, plants: exact };

  const common = plants.filter((plant) => normalize(commonName(plant.displayName)) === plantQuery);
  if (common.length) {
    const filtered = scientificQuery
      ? common.filter((plant) => normalize(plant.scientificName).includes(scientificQuery))
      : common;
    return { request, plants: filtered.length ? filtered : common };
  }

  const partial = plants.filter((plant) => {
    const haystack = `${normalize(plant.displayName)} ${normalize(plant.scientificName)}`;
    return haystack.includes(plantQuery);
  });
  const filtered = scientificQuery
    ? partial.filter((plant) => normalize(plant.scientificName).includes(scientificQuery))
    : partial;
  return { request, plants: filtered };
}

export function matchSeedList(requests: SeedRequest[]): SeedMatch[] {
  return requests.map((request) => matchSeed(request));
}

export function catalogPlantById(id: string): Plant | undefined {
  return plants.find((plant) => plant.id === id);
}
