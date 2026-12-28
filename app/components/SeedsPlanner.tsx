"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { PlantTitle } from "@/app/components/PlantTitle";
import { formatLongDate, formatShortWindowRange, windowLabel } from "@/lib/format";
import {
  SEED_LIST_EVENT,
  SEED_LIST_KEY,
  parseSeedListStore,
  type SavedSeed,
} from "@/lib/seed-list";
import { matchSeed, parseSeedList } from "@/lib/seeds";
import {
  buildMonthGrid,
  defaultSelectedDay,
  formatMonthTitle,
  monthFromDate,
  shiftMonth,
  sowingsForDay,
  weekdayLabels,
} from "@/lib/month";
import type { CalendarPlant, CalendarResult, WindowKind } from "@/lib/types";

const TABLE_KINDS: WindowKind[] = ["indoorStart", "directSow", "transplant"];

function readSeeds(): SavedSeed[] {
  return parseSeedListStore(window.localStorage.getItem(SEED_LIST_KEY));
}

function writeSeeds(seeds: SavedSeed[]) {
  window.localStorage.setItem(SEED_LIST_KEY, JSON.stringify(seeds));
  window.dispatchEvent(new Event(SEED_LIST_EVENT));
}

function queryString(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
  }
  return params.toString();
}

export function SeedsPlanner({
  calendar,
  month,
  day,
}: {
  calendar: CalendarResult;
  month?: string;
  day?: string;
}) {
  const [seeds, setSeeds] = useState<SavedSeed[]>([]);
  const [plant, setPlant] = useState("");
  const [scientificName, setScientificName] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function sync() {
      setSeeds(readSeeds());
      setReady(true);
    }
    sync();
    window.addEventListener(SEED_LIST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SEED_LIST_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const matches = useMemo(
    () =>
      seeds.map((seed) => ({
        seed,
        match: matchSeed({ plant: seed.plant, scientificName: seed.scientificName }),
      })),
    [seeds],
  );

  const matchedIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of matches) {
      for (const catalogPlant of item.match.plants) ids.add(catalogPlant.id);
    }
    return ids;
  }, [matches]);

  const filteredCalendar = useMemo<CalendarResult>(
    () => ({
      ...calendar,
      plants: calendar.plants.filter((item) => matchedIds.has(item.id)),
    }),
    [calendar, matchedIds],
  );

  const currentMonth = month && /^\d{4}-\d{2}$/.test(month) ? month : monthFromDate(calendar.today);
  const selectedDay = defaultSelectedDay(
    filteredCalendar,
    currentMonth,
    day && day.startsWith(currentMonth) ? day : undefined,
  );
  const weekStartsOn = calendar.country === "CA" ? 1 : 0;
  const cells = buildMonthGrid(filteredCalendar, currentMonth, weekStartsOn);
  const dayPlants = sowingsForDay(filteredCalendar, selectedDay)
    .map((item) => filteredCalendar.plants.find((plantItem) => plantItem.id === item.plantId))
    .filter((item, index, list): item is CalendarPlant => Boolean(item) && list.findIndex((other) => other?.id === item?.id) === index);
  const locale = calendar.country === "CA" ? "en-CA" : "en-US";
  const baseQuery = {
    code: calendar.input,
    today: calendar.today,
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const names = parseSeedList(plant);
    if (!names.length) return;
    const next = [...seeds];
    for (const name of names) {
      next.push({
        id: crypto.randomUUID(),
        plant: name,
        scientificName: names.length === 1 ? scientificName.trim() || undefined : undefined,
      });
    }
    writeSeeds(next);
    setPlant("");
    setScientificName("");
  }

  function onRemove(id: string) {
    writeSeeds(seeds.filter((seed) => seed.id !== id));
  }

  return (
    <>
      <form className="location-form seed-form" onSubmit={onSubmit}>
        <label htmlFor="seed-plant">Plant</label>
        <input
          id="seed-plant"
          name="plant"
          value={plant}
          onChange={(event) => setPlant(event.target.value)}
          placeholder="Tomato, peas, basil"
          autoComplete="off"
          required
        />
        <label htmlFor="seed-scientific">Scientific name (optional)</label>
        <input
          id="seed-scientific"
          name="scientificName"
          value={scientificName}
          onChange={(event) => setScientificName(event.target.value)}
          placeholder="Solanum lycopersicum"
          autoComplete="off"
        />
        <button type="submit">Add seeds</button>
        <p className="help">Press Enter to place these seeds on their sowing dates.</p>
      </form>

      {ready && seeds.length === 0 ? (
        <p className="help">Add the seeds you want to grow. Seeded will place each catalog plant on its sowing dates.</p>
      ) : null}

      {matches.length ? (
        <section className="plant-group" aria-labelledby="seed-list-heading">
          <h2 id="seed-list-heading">
            Your seeds
            <span>{seeds.length}</span>
          </h2>
          <ul>
            {matches.map(({ seed, match }) => {
              const calendarPlants = match.plants
                .map((item) => calendar.plants.find((plantItem) => plantItem.id === item.id))
                .filter((item): item is CalendarPlant => Boolean(item));
              const sample = calendarPlants[0];
              return (
                <li key={seed.id} className="seed-match">
                  <div>
                    <PlantTitle
                      displayName={seed.plant}
                      scientificName={seed.scientificName || sample?.scientificName || "Scientific name not given"}
                    />
                    {calendarPlants.length === 0 ? (
                      <p className="help">This plant is not in the Seeded catalog, so no sowing dates are shown.</p>
                    ) : !calendar.frostAvailable ? (
                      <p className="help">Frost dates are unavailable, so sowing dates cannot be placed.</p>
                    ) : sample?.plantStatus === "too-short" ? (
                      <p className="help">The frost-free season is too short for this plant here.</p>
                    ) : sample && sample.windows.length === 0 ? (
                      <p className="help">No sourced sowing window is available for this plant yet.</p>
                    ) : sample ? (
                      <div className="sow-table-wrap">
                        <table className="sow-table">
                          <thead>
                            <tr>
                              {TABLE_KINDS.map((kind) => (
                                <th key={kind} scope="col">
                                  {windowLabel(kind)}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              {TABLE_KINDS.map((kind) => {
                                const window = sample.windows.find((item) => item.kind === kind);
                                return (
                                  <td key={kind}>
                                    {window ? formatShortWindowRange(window.start, window.end) : "—"}
                                  </td>
                                );
                              })}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                    {calendarPlants.length > 1 ? (
                      <p className="help">
                        Catalog matches: {calendarPlants.map((item) => item.displayName).join(", ")}
                      </p>
                    ) : null}
                  </div>
                  <button type="button" className="seed-remove" onClick={() => onRemove(seed.id)}>
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {filteredCalendar.plants.length ? (
        <>
          <section className="month-calendar" aria-labelledby="seed-month-heading">
            <div className="month-toolbar">
              <Link
                className="month-nav"
                href={`/seeds?${queryString({
                  ...baseQuery,
                  month: shiftMonth(currentMonth, -1),
                })}`}
              >
                Previous month
              </Link>
              <h2 id="seed-month-heading">{formatMonthTitle(currentMonth, locale)}</h2>
              <Link
                className="month-nav"
                href={`/seeds?${queryString({
                  ...baseQuery,
                  month: shiftMonth(currentMonth, 1),
                })}`}
              >
                Next month
              </Link>
            </div>
            <div className="month-grid" aria-labelledby="seed-month-heading">
              {weekdayLabels(weekStartsOn).map((label) => (
                <div className="month-weekday" key={label}>
                  {label}
                </div>
              ))}
              {cells.map((cell, index) =>
                cell.date ? (
                  <Link
                    key={cell.date}
                    href={`/seeds?${queryString({
                      ...baseQuery,
                      month: currentMonth,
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
                    aria-current={cell.date === selectedDay ? "date" : undefined}
                    aria-label={`${formatLongDate(cell.date, calendar.country)}${
                      cell.sowings.length ? `, ${cell.sowings.length} to sow` : ", nothing to sow"
                    }`}
                  >
                    <span className="month-day-number">{cell.day}</span>
                    {cell.sowings.length > 0 ? (
                      <span className="month-day-count">{cell.sowings.length} to sow</span>
                    ) : (
                      <span className="month-day-count empty"> </span>
                    )}
                  </Link>
                ) : (
                  <div className="month-day empty" key={`empty-${index}`} />
                ),
              )}
            </div>
          </section>
          <section className="day-panel" aria-labelledby="seed-day-heading">
            <h2 id="seed-day-heading">{formatLongDate(selectedDay, calendar.country)}</h2>
            {dayPlants.length === 0 ? (
              <p className="help">None of your seeds have a sowing window open on this date.</p>
            ) : (
              <ul className="seed-day-list">
                {dayPlants.map((item) => (
                  <li key={item.id}>
                    <PlantTitle displayName={item.displayName} scientificName={item.scientificName} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
