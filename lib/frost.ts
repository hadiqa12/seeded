import caTable from "../data/ca-fsa-frost.json";
import usTable from "../data/us-zip-frost.json";
import type { Country, FrostRecord } from "./types";

type CompactRow = [
  string,
  string,
  string | null,
  string | null,
  string | null,
  string | null,
  number | null,
];

const usFrost = usTable as Record<string, CompactRow>;
const caFrost = caTable as Record<string, CompactRow>;

function expand(code: string, row: CompactRow): FrostRecord {
  return {
    code,
    placeName: row[0],
    region: row[1],
    lastSpringFrost: row[2],
    firstFallFrost: row[3],
    stationName: row[4],
    stationId: row[5],
    stationDistanceKm: row[6],
  };
}

export function lookupFrost(country: Country, lookupCode: string): FrostRecord | null {
  const table = country === "US" ? usFrost : caFrost;
  const row = table[lookupCode];
  return row ? expand(lookupCode, row) : null;
}
