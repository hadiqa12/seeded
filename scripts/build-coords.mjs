import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "data-src");
const US_STATES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID",
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA",
  "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
]);

function roundCoord(value) {
  return Math.round(value * 10000) / 10000;
}

async function loadUsCoords() {
  const places = new Map();
  const geonames = await readFile(path.join(src, "geonames-us", "US.txt"), "utf8");
  for (const line of geonames.split(/\r?\n/)) {
    if (!line) continue;
    const cols = line.split("\t");
    const zip = cols[1];
    const region = cols[4];
    const lat = Number(cols[9]);
    const lon = Number(cols[10]);
    if (!/^\d{5}$/.test(zip) || !US_STATES.has(region)) continue;
    if (/^(APO|FPO|DPO)\b/i.test(cols[2])) continue;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    places.set(zip, [roundCoord(lat), roundCoord(lon)]);
  }

  const zcta = await readFile(path.join(src, "zcta", "2024_Gaz_zcta_national.txt"), "utf8");
  for (const line of zcta.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cols = line.trim().split(/\s+/);
    const zip = cols[0];
    const lat = Number(cols[5]);
    const lon = Number(cols[6]);
    if (!/^\d{5}$/.test(zip) || places.has(zip)) continue;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    places.set(zip, [roundCoord(lat), roundCoord(lon)]);
  }

  return Object.fromEntries(places);
}

async function loadCanadaCoords() {
  const places = {};
  const text = await readFile(path.join(src, "geonames-ca", "CA.txt"), "utf8");
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const cols = line.split("\t");
    const fsa = cols[1];
    const lat = Number(cols[9]);
    const lon = Number(cols[10]);
    if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/.test(fsa)) continue;
    if (fsa === "H0H") continue;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    places[fsa] = [roundCoord(lat), roundCoord(lon)];
  }
  return places;
}

const us = await loadUsCoords();
const ca = await loadCanadaCoords();

await writeFile(path.join(root, "data", "us-zip-coords.json"), JSON.stringify(us));
await writeFile(path.join(root, "data", "ca-fsa-coords.json"), JSON.stringify(ca));

console.log(
  JSON.stringify(
    {
      usPlaces: Object.keys(us).length,
      caPlaces: Object.keys(ca).length,
      boston: us["02108"],
      wendell: us["27591"],
      toronto: ca["M5V"],
    },
    null,
    2,
  ),
);
