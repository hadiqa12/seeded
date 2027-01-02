import { buildCalendar } from "../lib/calendar.ts";
import { lookupCoordinates } from "../lib/coords.ts";
import {
  addCustomEntry,
  parseCustomStore,
  removeCustomEntry,
  sanitizeCustomText,
} from "../lib/custom-entries.ts";
import { addDays, daysBetween, seasonForDate } from "../lib/dates.ts";
import { parseLocation } from "../lib/location.ts";
import { matchSeed } from "../lib/seeds.ts";
import { resolveCityName, suggestLocations } from "../lib/suggest.ts";
import { sowingsForDay } from "../lib/month.ts";
import { resolveLocation } from "../lib/resolve.ts";
import { lookupHardinessZone } from "../lib/zone.ts";
import { parseForecast, parseMonthWeather, weatherCondition, weatherKind } from "../lib/weather.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const zip = parseLocation("02108-1234");
assert(zip.ok && zip.lookupCode === "02108", "ZIP+4 should use the first five digits");

const leading = parseLocation("01001");
assert(leading.ok && leading.lookupCode === "01001", "leading zeros should be kept");

const postal = parseLocation("m5v2t6");
assert(postal.ok && postal.lookupCode === "M5V", "Canadian postal codes should locate by FSA");

const fsaOnly = parseLocation("M5V");
assert(!fsaOnly.ok, "FSA-only input should be rejected");

const bostonCity = resolveLocation("Boston, MA");
assert(bostonCity.ok && bostonCity.match.frost.placeName === "Boston", "Boston, MA should resolve as a city");
const bostonSuggest = suggestLocations("bost");
assert(
  bostonSuggest.some((item) => item.label.includes("Boston")),
  "typing bost should suggest Boston",
);
const zipSuggest = suggestLocations("0210");
assert(
  zipSuggest.some((item) => item.code.startsWith("0210")),
  "typing 0210 should suggest matching ZIP codes",
);
assert(resolveCityName("Springfield") === null, "an ambiguous city name should ask for a suggestion");

const empty = parseLocation(" ");
assert(!empty.ok, "empty input should be rejected");

const boston = resolveLocation("02108");
assert(boston.ok, "Boston ZIP should resolve");
if (!boston.ok) throw new Error("Boston ZIP should resolve");
assert(lookupHardinessZone("US", "27591") === "8a", "Wendell ZIP 27591 should be USDA Zone 8a");
assert(lookupHardinessZone("US", "02108") === "7a", "Boston ZIP 02108 should be USDA Zone 7a");
assert(lookupHardinessZone("CA", "M5V") === null, "Canada should not invent a hardiness zone");

const tomatoSpring = buildCalendar(boston.match, "2026-04-10");
assert(tomatoSpring.hardinessZone === "7a", "Boston calendar should carry USDA Zone 7a");
const tomato = tomatoSpring.plants.find((plant) => plant.id === "tomato-roma");
assert(tomato, "tomato should be in the catalog");
assert(tomato?.frostSensitive === true, "tomato should be frost-sensitive");
const peas = tomatoSpring.plants.find((plant) => plant.id === "peas-sugar-snap");
assert(peas?.frostSensitive === false, "peas should be frost-tolerant");
assert(tomatoSpring.lastSpringFrostDate === "2026-04-04", "Boston 2026 last frost should be April 4");
assert(tomatoSpring.seasonLengthDays === 219, "Boston frost-free season should be 219 days");
assert(daysBetween("2026-04-04", "2026-11-09") === 219, "daysBetween should count the frost-free span");
assert(
  tomato?.windows.find((window) => window.kind === "indoorStart")?.start ===
    addDays("2026-04-04", -49),
  "tomato indoor start should be 49 days before last frost",
);
assert(
  tomato?.windows.find((window) => window.kind === "transplant")?.start ===
    addDays("2026-04-04", 7),
  "tomato transplant should start 7 days after last frost",
);

const december = buildCalendar(boston.match, "2026-12-25");
assert(december.seasonYear === 2027, "after fall frost the calendar should roll to next spring");
assert(
  december.plants.some((plant) => plant.plantStatus === "upcoming"),
  "December Boston calendar should show upcoming plants",
);

const miami = resolveLocation("33101");
assert(miami.ok, "Miami ZIP should resolve");
if (!miami.ok) throw new Error("Miami ZIP should resolve");
const miamiSeason = seasonForDate("2026-12-25", "01-18", "01-13");
assert(miamiSeason.seasonYear === 2026, "Miami wrap season should still be 2026 on Dec 25");
assert(miamiSeason.firstFallFrostDate === "2027-01-13", "Miami fall frost should land in January 2027");

const honolulu = resolveLocation("96813");
assert(honolulu.ok, "Honolulu ZIP should resolve as a place");
if (!honolulu.ok) throw new Error("Honolulu ZIP should resolve as a place");
const honoluluCalendar = buildCalendar(honolulu.match, "2026-04-10");
assert(!honoluluCalendar.frostAvailable, "Honolulu should not invent frost dates");
assert(honoluluCalendar.seasonLengthDays === null, "Honolulu should not invent a season length");

const canada = resolveLocation("M5V 2T6");
assert(canada.ok && canada.match.frost.placeName.includes("Toronto"), "Toronto postal code should resolve");

const decemberBoston = buildCalendar(boston.match, "2026-12-25");
const tomatoIndoorDay = sowingsForDay(decemberBoston, "2027-02-14");
assert(
  tomatoIndoorDay.some((item) => item.plantId === "tomato-roma" && item.kind === "indoorStart"),
  "Boston tomato indoor start should appear on February 14, 2027",
);
assert(
  sowingsForDay(decemberBoston, "2027-02-13").every(
    (item) => !(item.plantId === "tomato-roma" && item.kind === "indoorStart"),
  ),
  "Boston tomato indoor start should not appear before February 14, 2027",
);

const bostonCoords = lookupCoordinates("US", "02108");
assert(bostonCoords && bostonCoords.latitude > 42 && bostonCoords.longitude < -70, "Boston coordinates should resolve");
const torontoCoords = lookupCoordinates("CA", "M5V");
assert(torontoCoords && torontoCoords.latitude > 43 && torontoCoords.longitude < -79, "Toronto coordinates should resolve");
assert(weatherCondition(65) === "Heavy rain", "weather code 65 should read as heavy rain");
assert(weatherKind(0) === "sun", "clear weather should use the sun icon");
assert(weatherKind(3) === "cloud", "overcast weather should use the cloud icon");
assert(weatherKind(63) === "rain", "rain should use the umbrella icon");
assert(weatherKind(73) === "snow", "snow should use the snow icon");
assert(
  parseMonthWeather({ daily: { time: ["2027-01-05"], weather_code: [2] } })["2027-01-05"]?.kind === "cloud",
  "month weather should map a partly cloudy day to clouds",
);

const sampleForecast = parseForecast(
  {
    daily: {
      time: [
        "2026-12-28",
        "2026-12-29",
        "2026-12-30",
        "2026-12-31",
        "2027-01-01",
        "2027-01-02",
        "2027-01-03",
        "2027-01-04",
        "2027-01-05",
        "2027-01-06",
      ],
      weather_code: [65, 63, 75, 3, 3, 73, 73, 73, 3, 0],
      temperature_2m_max: [51.5, 50.1, 39.5, 42.4, 43.2, 38.5, 32.9, 39.5, 39.1, 42.7],
      temperature_2m_min: [35.5, 34.8, 32.3, 32.9, 33.7, 32.6, 28.3, 31.3, 30.7, 34.6],
      precipitation_probability_max: [100, 86, 86, 0, 3, 11, 9, 3, 21, 27],
    },
  },
  "US",
);
assert(sampleForecast.ok, "a complete Open-Meteo payload should parse");
if (sampleForecast.ok) {
  assert(sampleForecast.days.length === 10, "forecast should keep 10 days");
  assert(sampleForecast.unit === "F", "US forecasts should use Fahrenheit");
  assert(sampleForecast.days[0].high === 52, "forecast highs should round to whole degrees");
  assert(sampleForecast.days[0].condition === "Heavy rain", "forecast day should use the weather code label");
}

assert(sanitizeCustomText("  pea   trellis  ") === "pea trellis", "custom text should trim extra spaces");
const customStore = addCustomEntry({}, "02108", "2026-04-10", "Tomato", "entry-1", "Solanum lycopersicum");
assert(
  customStore["02108"]["2026-04-10"][0].plant === "Tomato",
  "custom entries should save the plant name on the chosen date",
);
assert(
  parseCustomStore(JSON.stringify(customStore))["02108"]["2026-04-10"][0].scientificName ===
    "Solanum lycopersicum",
  "custom entries should keep an optional scientific name",
);
assert(
  parseCustomStore(JSON.stringify({ "02108": { "2026-04-10": [{ id: "old", text: "Pea trellis" }] } }))[
    "02108"
  ]["2026-04-10"][0].plant === "Pea trellis",
  "older custom notes should still load as plant names",
);
assert(
  !removeCustomEntry(customStore, "02108", "2026-04-10", "entry-1")["02108"],
  "removing the last custom entry should clear that location",
);
assert(matchSeed({ plant: "tomato" }).plants.length >= 1, "tomato should match catalog plants");
assert(matchSeed({ plant: "not-a-real-seed-xyz" }).plants.length === 0, "unknown seeds should stay unmatched");

console.log("engine checks passed");
