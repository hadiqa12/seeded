import { redirect } from "next/navigation";
import { LocationForm } from "@/app/components/LocationForm";
import { plantCount } from "@/lib/calendar";
import { isIsoDate, utcToday } from "@/lib/dates";
import { resolveLocation } from "@/lib/resolve";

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

  const query = new URLSearchParams({ code, today });
  redirect(`/calendar?${query.toString()}`);
}
