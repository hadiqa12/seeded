import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "data-src");
const MAX_STATION_KM = 120;
const US_STATES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID",
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA",
  "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
]);
const CA_PROVINCES = {
  ALBERTA: "AB",
  "BRITISH COLUMBIA": "BC",
  MANITOBA: "MB",
  "NEW BRUNSWICK": "NB",
  "NEWFOUNDLAND AND LABRADOR": "NL",
  "NORTHWEST TERRITORIES": "NT",
  "NOVA SCOTIA": "NS",
  NUNAVUT: "NU",
  ONTARIO: "ON",
  "PRINCE EDWARD ISLAND": "PE",
  QUEBEC: "QC",
  SASKATCHEWAN: "SK",
  YUKON: "YT",
  "YUKON TERRITORY": "YT",
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parseCsvLine(line) {
  const values = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  values.push(current);
  return values.map((value) => value.trim());
}

function toMonthDay(value) {
  const match = String(value).trim().match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!match) return null;
  return `${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`;
}

function parseEcccDate(value) {
  const match = String(value).trim().match(/^([A-Za-z]{3})\s+(\d{1,2})$/);
  if (!match) return null;
  const months = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
  };
  const month = months[match[1]];
  if (!month) return null;
  return `${month}-${match[2].padStart(2, "0")}`;
}

function stationRegionFromName(name) {
  const match = String(name).match(/, ([A-Z]{2}) US$/);
  return match ? match[1] : "";
}

function nearestStation(lat, lon, stations, region) {
  const local = region ? stations.filter((station) => station.region === region) : [];
  const pool = local.length ? local : stations;
  let best = null;
  let bestKm = Infinity;
  for (const station of pool) {
    const km = haversineKm(lat, lon, station.lat, station.lon);
    if (km < bestKm) {
      best = station;
      bestKm = km;
    }
  }
  if (!best || bestKm > MAX_STATION_KM) return null;
  return { station: best, distanceKm: Math.round(bestKm) };
}

async function loadNoaaStations() {
  const dir = path.join(src, "noaa");
  const files = (await readdir(dir)).filter((name) => name.endsWith(".csv"));
  const stations = [];

  for (const file of files) {
    const text = await readFile(path.join(dir, file), "utf8");
    const [headerLine, rowLine] = text.split(/\r?\n/);
    if (!headerLine || !rowLine) continue;
    const headers = parseCsvLine(headerLine);
    const row = parseCsvLine(rowLine);
    const get = (name) => row[headers.indexOf(name)] ?? "";
    const lastFlag = get("meas_flag_ANN-TMIN-PRBLST-T32FP50");
    const firstFlag = get("meas_flag_ANN-TMIN-PRBFST-T32FP50");
    if (["M", "V", "Y"].includes(lastFlag) || ["M", "V", "Y"].includes(firstFlag)) {
      continue;
    }
    const lastSpringFrost = toMonthDay(get("ANN-TMIN-PRBLST-T32FP50"));
    const firstFallFrost = toMonthDay(get("ANN-TMIN-PRBFST-T32FP50"));
    const lat = Number(get("LATITUDE"));
    const lon = Number(get("LONGITUDE"));
    const name = get("NAME");
    const region = stationRegionFromName(name);
    if (!lastSpringFrost || !firstFallFrost || Number.isNaN(lat) || Number.isNaN(lon)) {
      continue;
    }
    const id = get("STATION");
    if (!id.startsWith("US") || !US_STATES.has(region)) continue;
    stations.push({ id, name, region, lat, lon, lastSpringFrost, firstFallFrost });
  }

  return stations;
}

async function loadUsPlaces() {
  const places = new Map();
  const geonames = await readFile(path.join(src, "geonames-us", "US.txt"), "utf8");
  for (const line of geonames.split(/\r?\n/)) {
    if (!line) continue;
    const cols = line.split("\t");
    const zip = cols[1];
    const region = cols[4];
    if (!/^\d{5}$/.test(zip) || !US_STATES.has(region)) continue;
    if (/^(APO|FPO|DPO)\b/i.test(cols[2])) continue;
    places.set(zip, {
      zip,
      placeName: cols[2],
      region,
      lat: Number(cols[9]),
      lon: Number(cols[10]),
    });
  }

  const zcta = await readFile(path.join(src, "zcta", "2024_Gaz_zcta_national.txt"), "utf8");
  for (const line of zcta.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cols = line.trim().split(/\s+/);
    const zip = cols[0];
    if (!/^\d{5}$/.test(zip) || places.has(zip)) continue;
    places.set(zip, {
      zip,
      placeName: `ZIP ${zip}`,
      region: "",
      lat: Number(cols[5]),
      lon: Number(cols[6]),
    });
  }

  return [...places.values()].filter(
    (place) =>
      US_STATES.has(place.region) &&
      Number.isFinite(place.lat) &&
      Number.isFinite(place.lon),
  );
}

async function loadCanadaStations() {
  const inventoryText = await readFile(
    path.join(src, "eccc", "1991_2020_Canadian_Climate_Normals_CANADA_station_inventory.csv"),
    "utf8",
  );
  const inventory = new Map();
  for (const line of inventoryText.split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cols = parseCsvLine(line);
    const name = cols[0];
    if (!inventory.has(name)) {
      inventory.set(name, {
        name,
        region: CA_PROVINCES[cols[6]] ?? "",
        lat: Number(cols[7]),
        lon: Number(cols[8]),
      });
    }
  }

  const frost = new Map();
  const dataText = await readFile(
    path.join(src, "eccc", "1991-2020_Canadian_Climate_Normals_CANADA_Data.csv"),
    "utf8",
  );
  for (const line of dataText.split(/\r?\n/).slice(1)) {
    if (!line.includes("Frost-Free")) continue;
    const cols = parseCsvLine(line);
    const name = cols[0];
    const element = cols[4];
    const yearValue = cols[17];
    const current = frost.get(name) ?? {};
    if (element.includes("last temperature in spring") && element.includes("(50%)")) {
      current.lastSpringFrost = parseEcccDate(yearValue);
    }
    if (element.includes("first temperature in fall") && element.includes("(50%)")) {
      current.firstFallFrost = parseEcccDate(yearValue);
    }
    frost.set(name, current);
  }

  const stations = [];
  for (const [name, dates] of frost) {
    const meta = inventory.get(name);
    if (!meta || !dates.lastSpringFrost || !dates.firstFallFrost) continue;
    if (!Number.isFinite(meta.lat) || !Number.isFinite(meta.lon) || !meta.region) continue;
    stations.push({
      id: name,
      name,
      region: meta.region,
      lat: meta.lat,
      lon: meta.lon,
      lastSpringFrost: dates.lastSpringFrost,
      firstFallFrost: dates.firstFallFrost,
    });
  }
  return stations;
}

async function loadCanadaPlaces() {
  const text = await readFile(path.join(src, "geonames-ca", "CA.txt"), "utf8");
  const places = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const cols = line.split("\t");
    const fsa = cols[1];
    if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/.test(fsa)) continue;
    if (fsa === "H0H") continue;
    places.push({
      fsa,
      placeName: cols[2],
      region: cols[4],
      lat: Number(cols[9]),
      lon: Number(cols[10]),
    });
  }
  return places.filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lon));
}

function compileTable(places, stations, codeKey) {
  const table = {};
  let unmatched = 0;
  for (const place of places) {
    const match = nearestStation(place.lat, place.lon, stations, place.region);
    if (!match) {
      unmatched += 1;
      table[place[codeKey]] = [
        place.placeName,
        place.region,
        null,
        null,
        null,
        null,
        null,
      ];
      continue;
    }
    table[place[codeKey]] = [
      place.placeName,
      place.region,
      match.station.lastSpringFrost,
      match.station.firstFallFrost,
      match.station.name,
      match.station.id,
      match.distanceKm,
    ];
  }
  return { table, unmatched };
}

const usStations = await loadNoaaStations();
const usPlaces = await loadUsPlaces();
const caStations = await loadCanadaStations();
const caPlaces = await loadCanadaPlaces();

const us = compileTable(usPlaces, usStations, "zip");
const ca = compileTable(caPlaces, caStations, "fsa");

await writeFile(path.join(root, "data", "us-zip-frost.json"), JSON.stringify(us.table));
await writeFile(path.join(root, "data", "ca-fsa-frost.json"), JSON.stringify(ca.table));

console.log(
  JSON.stringify(
    {
      usStations: usStations.length,
      usPlaces: Object.keys(us.table).length,
      usUnmatched: us.unmatched,
      caStations: caStations.length,
      caPlaces: Object.keys(ca.table).length,
      caUnmatched: ca.unmatched,
      sampleUs: us.table["97201"] ?? us.table["02108"],
      sampleBoston: us.table["02108"],
      sampleHonolulu: us.table["96813"],
      sampleMiami: us.table["33101"],
      sampleCa: ca.table["M5V"],
      sampleThunderBay: ca.table["P7C"],
      sampleBanff: ca.table["T1L"],
    },
    null,
    2,
  ),
);
