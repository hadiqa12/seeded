import { buildCalendar } from "../lib/calendar.ts";
import { addDays, seasonForDate } from "../lib/dates.ts";
import { parseLocation } from "../lib/location.ts";
import { sowingsForDay } from "../lib/month.ts";
import { resolveLocation } from "../lib/resolve.ts";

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

const empty = parseLocation(" ");
assert(!empty.ok, "empty input should be rejected");

const boston = resolveLocation("02108");
assert(boston.ok, "Boston ZIP should resolve");
if (!boston.ok) throw new Error("Boston ZIP should resolve");

const tomatoSpring = buildCalendar(boston.match, "2026-04-10");
const tomato = tomatoSpring.plants.find((plant) => plant.id === "tomato-roma");
assert(tomato, "tomato should be in the catalog");
assert(tomato?.frostSensitive === true, "tomato should be frost-sensitive");
const peas = tomatoSpring.plants.find((plant) => plant.id === "peas-sugar-snap");
assert(peas?.frostSensitive === false, "peas should be frost-tolerant");
assert(tomatoSpring.lastSpringFrostDate === "2026-04-04", "Boston 2026 last frost should be April 4");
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

console.log("engine checks passed");
