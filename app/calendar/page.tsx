import Link from "next/link";
import { CustomDayMarks } from "@/app/components/CustomDayMarks";
import { DayCustomEntries } from "@/app/components/DayCustomEntries";
import { FrostCard } from "@/app/components/FrostCard";
import { FrostLabel } from "@/app/components/FrostLabel";
import { LocationForm } from "@/app/components/LocationForm";
import { PlantSowingDetails } from "@/app/components/PlantSowingDetails";
import { PlantTitle } from "@/app/components/PlantTitle";
import { TodaySync } from "@/app/components/TodaySync";
import { WeatherIcon } from "@/app/components/WeatherIcon";
import { WeatherStrip } from "@/app/components/WeatherStrip";
import { buildCalendar } from "@/lib/calendar";
import { lookupCoordinates } from "@/lib/coords";
import { isIsoDate, utcToday } from "@/lib/dates";
import { formatLongDate, formatPlace, formatShortWindowRange, windowLabel } from "@/lib/format";
import {
  buildMonthGrid,
  defaultSelectedDay,
  formatMonthTitle,
  isMonthParam,
  monthFromDate,
  shiftMonth,
  sowingsForDay,
  weekdayLabels,
} from "@/lib/month";
import { resolveLocation } from "@/lib/resolve";
import type { CalendarPlant, WindowKind } from "@/lib/types";
import {
  fetchMonthWeather,
  fetchTenDayForecast,
  weatherKindLabel,
  type DayWeather,
} from "@/lib/weather";

const TABLE_KINDS: WindowKind[] = ["indoorStart", "directSow", "transplant"];

function queryString(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
  }
  return params.toString();
}

function uniquePlantsForDay(
  calendarPlants: CalendarPlant[],
  plantIds: string[],
): CalendarPlant[] {
  const seen = new Set<string>();
  const plants: CalendarPlant[] = [];
  for (const id of plantIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const plant = calendarPlants.find((item) => item.id === id);
    if (plant) plants.push(plant);
  }
  return plants;
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; today?: string; month?: string; day?: string }>;
}) {
  const params = await searchParams;
  const code = params.code?.trim() ?? "";
  const today = params.today && isIsoDate(params.today) ? params.today : utcToday();

  if (!code) {
    return (
      <main className="page">
        <header className="hero">
          <h1>Sowing calendar</h1>
          <p className="lede">Enter a city or ZIP code to see which plants to sow on each date.</p>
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
          <h1>Check the location</h1>
        </header>
        <LocationForm defaultCode={code} error={resolved.error} />
      </main>
    );
  }

  const calendar = buildCalendar(resolved.match, today);
  const coordinates = lookupCoordinates(calendar.country, calendar.lookupCode);
  const month = params.month && isMonthParam(params.month) ? params.month : monthFromDate(today);
  const [forecast, monthWeather] = coordinates
    ? await Promise.all([
        fetchTenDayForecast(coordinates, calendar.country),
        fetchMonthWeather(coordinates, month),
      ])
    : [
        { ok: false as const, error: "Weather forecast is unavailable for this place." },
        {} as Record<string, DayWeather>,
      ];
  const selectedDay = defaultSelectedDay(
    calendar,
    month,
    params.day && isIsoDate(params.day) ? params.day : undefined,
  );
  const weekStartsOn = calendar.country === "CA" ? 1 : 0;
  const cells = buildMonthGrid(calendar, month, weekStartsOn);
  const selectedSowings = sowingsForDay(calendar, selectedDay);
  const dayPlants = uniquePlantsForDay(
    calendar.plants,
    selectedSowings.map((item) => item.plantId),
  );
  const locale = calendar.country === "CA" ? "en-CA" : "en-US";
  const baseQuery = {
    code: calendar.input,
    today: calendar.today,
  };

  return (
    <main className="page page-wide">
      <TodaySync code={code} today={params.today} />
      <header className="hero compact">
        <h1>{formatPlace(calendar.placeName, calendar.region)}</h1>
        <FrostCard
          calendar={calendar}
          unavailableNote="Seeded found this place, but official 1991–2020 frost dates are not available from a nearby station. The calendar cannot place sowing dates without them."
        />
        <p className="lede">
          {calendar.country === "US" ? `ZIP ${calendar.lookupCode}` : calendar.input}
          {" · "}
          What to sow on each date
        </p>
      </header>

      <LocationForm defaultCode={code} />

      <WeatherStrip forecast={forecast} country={calendar.country} />

      <section className="month-calendar" aria-labelledby="month-heading">
        <CustomDayMarks location={calendar.lookupCode} />
        <div className="month-toolbar">
          <Link
            className="month-nav"
            href={`/calendar?${queryString({
              ...baseQuery,
              month: shiftMonth(month, -1),
            })}`}
          >
            Previous month
          </Link>
          <h2 id="month-heading">{formatMonthTitle(month, locale)}</h2>
          <Link
            className="month-nav"
            href={`/calendar?${queryString({
              ...baseQuery,
              month: shiftMonth(month, 1),
            })}`}
          >
            Next month
          </Link>
        </div>

        <div className="month-grid" aria-labelledby="month-heading">
          {weekdayLabels(weekStartsOn).map((label) => (
            <div className="month-weekday" key={label}>
              {label}
            </div>
          ))}
          {cells.map((cell, index) => {
            if (!cell.date) {
              return <div className="month-day empty" key={`empty-${index}`} />;
            }
            const weather = monthWeather[cell.date];
            return (
              <Link
                key={cell.date}
                href={`/calendar?${queryString({
                  ...baseQuery,
                  month,
                  day: cell.date,
                })}`}
                className={[
                  "month-day",
                  cell.isToday ? "today" : "",
                  cell.date === selectedDay ? "selected" : "",
                  cell.sowings.length ? "has-sowings" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-day={cell.date}
                aria-current={cell.date === selectedDay ? "date" : undefined}
                aria-label={`${formatLongDate(cell.date, calendar.country)}${
                  cell.sowings.length ? `, ${cell.sowings.length} to sow` : ", nothing to sow"
                }${weather ? `, ${weatherKindLabel(weather.kind)}` : ""}`}
              >
                <span className="month-day-top">
                  <span className="month-day-number">{cell.day}</span>
                  {weather ? <WeatherIcon kind={weather.kind} /> : null}
                </span>
                {cell.isLastSpringFrost ? <span className="frost-mark">Last frost</span> : null}
                {cell.isFirstFallFrost ? <span className="frost-mark">First frost</span> : null}
                {cell.sowings.length > 0 ? (
                  <span className="month-day-count">
                    {cell.sowings.length} to sow
                  </span>
                ) : (
                  <span className="month-day-count empty"> </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="day-panel" aria-labelledby="day-heading">
        <h2 id="day-heading">{formatLongDate(selectedDay, calendar.country)}</h2>
        {dayPlants.length === 0 ? (
          <p className="help">
            {calendar.frostAvailable
              ? "No sowing windows are open on this date."
              : "Sowing windows need frost dates, so none are shown for this place."}
          </p>
        ) : (
          <div className="sow-table-wrap">
            <table className="sow-table day-sow-table">
              <thead>
                <tr>
                  <th scope="col">Plant</th>
                  {TABLE_KINDS.map((kind) => (
                    <th key={kind} scope="col">
                      {windowLabel(kind)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dayPlants.map((plant) => (
                  <tr key={plant.id}>
                    <td>
                      <details className="day-plant">
                        <summary>
                          <PlantTitle
                            displayName={plant.displayName}
                            scientificName={plant.scientificName}
                          />
                          <FrostLabel frostSensitive={plant.frostSensitive} />
                          {plant.windowStatus === "draft" ? (
                            <span className="draft">Draft window</span>
                          ) : null}
                        </summary>
                        <PlantSowingDetails plant={plant} calendar={calendar} />
                      </details>
                    </td>
                    {TABLE_KINDS.map((kind) => {
                      const window = plant.windows.find((item) => item.kind === kind);
                      return (
                        <td key={kind}>
                          {window
                            ? formatShortWindowRange(window.start, window.end)
                            : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <DayCustomEntries location={calendar.lookupCode} date={selectedDay} />
      </section>
    </main>
  );
}
