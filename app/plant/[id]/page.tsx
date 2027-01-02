import Link from "next/link";
import { notFound } from "next/navigation";
import { FrostLabel } from "@/app/components/FrostLabel";
import { PlantSowingDetails } from "@/app/components/PlantSowingDetails";
import { PlantTitle } from "@/app/components/PlantTitle";
import { TodaySync } from "@/app/components/TodaySync";
import { buildCalendar, calendarPlant, findPlant, plantFrostSensitive } from "@/lib/calendar";
import { isIsoDate, utcToday } from "@/lib/dates";
import { formatPlace } from "@/lib/format";
import { resolveLocation } from "@/lib/resolve";

export default async function PlantPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ code?: string; today?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const plant = findPlant(id);
  if (!plant) notFound();

  const code = query.code?.trim() ?? "";
  const today = query.today && isIsoDate(query.today) ? query.today : utcToday();
  const resolved = code ? resolveLocation(code) : null;

  if (!resolved || !resolved.ok) {
    return (
      <main className="page">
        <p className="eyebrow">
          <Link href="/">Seeded</Link>
        </p>
        <PlantTitle
          displayName={plant.displayName}
          scientificName={plant.scientificName}
          asHeading
        />
        <FrostLabel frostSensitive={plantFrostSensitive(plant.scientificName)} />
        <p className="lede">Enter a location to see this plant&apos;s sowing windows.</p>
        <p>
          <Link className="text-link" href="/">
            Back to location entry
          </Link>
        </p>
      </main>
    );
  }

  const calendar = buildCalendar(resolved.match, today);
  const calendarEntry = calendarPlant(calendar, id);
  if (!calendarEntry) notFound();

  const backHref = `/calendar?code=${encodeURIComponent(calendar.input)}&today=${calendar.today}`;

  return (
    <main className="page">
      <TodaySync code={code} today={query.today} />
      <p className="eyebrow">
        <Link href={backHref}>Back to {formatPlace(calendar.placeName, calendar.region)}</Link>
      </p>
      <PlantTitle
        displayName={calendarEntry.displayName}
        scientificName={calendarEntry.scientificName}
        asHeading
      />

      <section className="frost-card">
        <PlantSowingDetails plant={calendarEntry} calendar={calendar} heading="h2" />
      </section>
    </main>
  );
}
