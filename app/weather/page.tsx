import { FrostCard } from "@/app/components/FrostCard";
import { LocationForm } from "@/app/components/LocationForm";
import { TodaySync } from "@/app/components/TodaySync";
import { WeatherStrip } from "@/app/components/WeatherStrip";
import { buildCalendar } from "@/lib/calendar";
import { lookupCoordinates } from "@/lib/coords";
import { isIsoDate, utcToday } from "@/lib/dates";
import { formatPlace } from "@/lib/format";
import { resolveLocation } from "@/lib/resolve";
import { fetchTenDayForecast } from "@/lib/weather";

export default async function WeatherPage({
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
          <h1>Weather</h1>
          <p className="lede">Enter a city or ZIP code to see the 10-day forecast.</p>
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
  const forecast = coordinates
    ? await fetchTenDayForecast(coordinates, calendar.country)
    : { ok: false as const, error: "Weather forecast is unavailable for this place." };

  return (
    <main className="page page-wide">
      <TodaySync code={code} today={params.today} />
      <header className="hero compact">
        <h1>{formatPlace(calendar.placeName, calendar.region)}</h1>
        <FrostCard
          calendar={calendar}
          unavailableNote="Seeded found this place, but official 1991–2020 frost dates are not available from a nearby station."
        />
        <p className="lede">10-day weather for this place</p>
      </header>
      <LocationForm defaultCode={code} />
      <WeatherStrip forecast={forecast} country={calendar.country} />
    </main>
  );
}
