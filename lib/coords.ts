import caTable from "../data/ca-fsa-coords.json";
import usTable from "../data/us-zip-coords.json";
import type { Country } from "./types";

type CoordRow = [number, number];

const usCoords = usTable as Record<string, CoordRow>;
const caCoords = caTable as Record<string, CoordRow>;

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export function lookupCoordinates(country: Country, lookupCode: string): Coordinates | null {
  const table = country === "US" ? usCoords : caCoords;
  const row = table[lookupCode];
  if (!row) return null;
  const [latitude, longitude] = row;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}
