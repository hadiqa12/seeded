import { buildCalendar } from "@/lib/calendar";
import { isIsoDate, utcToday } from "@/lib/dates";
import { resolveLocation } from "@/lib/resolve";

export function GET(request: Request) {
  const url = new URL(request.url);
  const resolved = resolveLocation(url.searchParams.get("code"));
  if (!resolved.ok) {
    return Response.json({ error: resolved.error }, { status: 400 });
  }

  const todayParam = url.searchParams.get("today");
  const today = todayParam && isIsoDate(todayParam) ? todayParam : utcToday();
  return Response.json(buildCalendar(resolved.match, today));
}
