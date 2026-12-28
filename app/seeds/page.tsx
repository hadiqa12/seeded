import { FrostCard } from "@/app/components/FrostCard";
import { LocationForm } from "@/app/components/LocationForm";
import { SeedsPlanner } from "@/app/components/SeedsPlanner";
import { TodaySync } from "@/app/components/TodaySync";
import { buildCalendar } from "@/lib/calendar";
import { isIsoDate, utcToday } from "@/lib/dates";
import { formatPlace } from "@/lib/format";
import { resolveLocation } from "@/lib/resolve";

export default async function SeedsPage({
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
          <h1>Add seeds</h1>
          <p className="lede">Enter a city or ZIP code first, then add the seeds you want to grow.</p>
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

  return (
    <main className="page page-wide">
      <TodaySync code={code} today={params.today} />
      <header className="hero compact">
        <h1>{formatPlace(calendar.placeName, calendar.region)}</h1>
        <FrostCard
          calendar={calendar}
          unavailableNote="Seeded found this place, but official 1991–2020 frost dates are not available from a nearby station. Sowing dates cannot be placed without them."
        />
        <p className="lede">Add seeds and Seeded will place them on their sowing dates.</p>
      </header>
      <LocationForm defaultCode={code} />
      <SeedsPlanner calendar={calendar} month={params.month} day={params.day} />
    </main>
  );
}
