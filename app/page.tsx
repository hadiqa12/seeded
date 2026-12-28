import Link from "next/link";
import { FrostCard } from "@/app/components/FrostCard";
import { FrostLabel } from "@/app/components/FrostLabel";
import { LocationForm } from "@/app/components/LocationForm";
import { PlantTitle } from "@/app/components/PlantTitle";
import { TodaySync } from "@/app/components/TodaySync";
import { buildCalendar, plantCount } from "@/lib/calendar";
import { isIsoDate, utcToday } from "@/lib/dates";
import {
  formatLongDate,
  formatPlace,
  formatWindowRange,
  plantStatusLabel,
} from "@/lib/format";
import { resolveLocation } from "@/lib/resolve";
import type { CalendarPlant, CalendarResult, PlantStatus } from "@/lib/types";

const GROUPS: PlantStatus[] = ["open", "upcoming", "past", "too-short", "none"];

function firstWindow(plant: CalendarPlant) {
  return plant.windows.find((window) => window.status === "open") ?? plant.windows[0];
}

function PlantGroup({
  status,
  plants,
  calendar,
}: {
  status: PlantStatus;
  plants: CalendarPlant[];
  calendar: CalendarResult;
}) {
  if (plants.length === 0) return null;

  return (
    <section className="plant-group" aria-labelledby={`group-${status}`}>
      <h2 id={`group-${status}`}>
        {plantStatusLabel(status)}
        <span>{plants.length}</span>
      </h2>
      {status === "too-short" ? (
        <p className="help">
          The frost-free season here is too short for these plants. Seeded does not invent a later
          date.
        </p>
      ) : null}
      <ul>
        {plants.map((plant) => {
          const window = firstWindow(plant);
          return (
            <li key={plant.id}>
              <Link
                href={`/plant/${plant.id}?code=${encodeURIComponent(calendar.input)}&today=${calendar.today}`}
              >
                <PlantTitle displayName={plant.displayName} scientificName={plant.scientificName} />
                <FrostLabel frostSensitive={plant.frostSensitive} />
                {window ? (
                  <span className="plant-window">
                    {window.label}: {formatWindowRange(window.start, window.end, calendar.country)}
                  </span>
                ) : (
                  <span className="plant-window">
                    {status === "too-short"
                      ? "The frost-free season is too short for this plant."
                      : "No sourced sowing window yet."}
                  </span>
                )}
                {plant.windowStatus === "draft" ? <span className="draft">Draft window</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; today?: string }>;
}) {
  const params = await searchParams;
  const code = params.code?.trim() ?? "";
  const today = params.today && isIsoDate(params.today) ? params.today : utcToday();

  if (!code) {
    return (
      <main className="page">
        <header className="hero">
          <p className="eyebrow">Seeded</p>
          <h1>Know what to sow, and when.</h1>
          <p className="lede">
            Enter a city or ZIP code. Seeded uses official 1991–2020 frost dates
            to show sowing windows for {plantCount} plants.
          </p>
        </header>
        <LocationForm />
      </main>
    );
  }

  const resolved = resolveLocation(code);
  if (!resolved.ok) {
    return (
      <main className="page">
        <header className="hero compact">
          <p className="eyebrow">Seeded</p>
          <h1>Check the location</h1>
        </header>
        <LocationForm defaultCode={code} error={resolved.error} />
      </main>
    );
  }

  const calendar = buildCalendar(resolved.match, today);
  const grouped = Object.fromEntries(
    GROUPS.map((status) => [status, calendar.plants.filter((plant) => plant.plantStatus === status)]),
  ) as Record<PlantStatus, CalendarPlant[]>;

  return (
    <main className="page">
      <TodaySync code={code} today={params.today} />
      <header className="hero compact">
        <p className="eyebrow">
          <Link href="/">Seeded</Link>
        </p>
        <h1>{formatPlace(calendar.placeName, calendar.region)}</h1>
        <FrostCard
          calendar={calendar}
          unavailableNote="Seeded found this place, but official 1991–2020 frost dates are not available from a nearby station. Sowing windows need those dates, so none are shown."
        />
        <p className="lede">
          {calendar.country === "US" ? `ZIP ${calendar.lookupCode}` : calendar.input}
          {" · "}
          Calendar date {formatLongDate(calendar.today, calendar.country)}
        </p>
      </header>

      <LocationForm defaultCode={code} />

      {calendar.frostAvailable
        ? GROUPS.map((status) => (
            <PlantGroup
              key={status}
              status={status}
              plants={grouped[status]}
              calendar={calendar}
            />
          ))
        : (
          <section className="plant-group">
            <h2>
              Plants
              <span>{calendar.plants.length}</span>
            </h2>
            <ul>
              {calendar.plants.map((plant) => (
                <li key={plant.id}>
                  <Link
                    href={`/plant/${plant.id}?code=${encodeURIComponent(calendar.input)}&today=${calendar.today}`}
                  >
                    <PlantTitle displayName={plant.displayName} scientificName={plant.scientificName} />
                    <FrostLabel frostSensitive={plant.frostSensitive} />
                    <span className="plant-window">Frost dates unavailable for this place.</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
    </main>
  );
}
