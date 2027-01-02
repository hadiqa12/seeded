import usZones from "../data/us-zip-zone.json";
import type { Country } from "./types";

const zones = usZones as Record<string, string>;

export function lookupHardinessZone(country: Country, lookupCode: string): string | null {
  if (country !== "US") return null;
  return zones[lookupCode] ?? null;
}

export function hardinessZoneLabel(country: Country, zone: string | null): string {
  if (!zone) return "Hardiness zone not listed";
  return country === "US" ? `USDA Zone ${zone}` : `Canadian Zone ${zone}`;
}
