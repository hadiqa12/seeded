import { formatMonthDay } from "@/lib/format";
import type { CalendarResult } from "@/lib/types";

export function FrostCard({
  calendar,
  unavailableNote,
}: {
  calendar: CalendarResult;
  unavailableNote: string;
}) {
  return (
    <section className="frost-card frost-under-city" aria-labelledby="frost-heading">
      <h2 id="frost-heading">{calendar.frostAvailable ? "Frost dates" : "Frost dates unavailable"}</h2>
      {calendar.frostAvailable ? (
        <>
          <dl>
            <div>
              <dt>Last spring frost</dt>
              <dd>{formatMonthDay(calendar.lastSpringFrost!, calendar.country)}</dd>
            </div>
            <div>
              <dt>First fall frost</dt>
              <dd>{formatMonthDay(calendar.firstFallFrost!, calendar.country)}</dd>
            </div>
          </dl>
          {calendar.seasonLengthDays != null ? (
            <p className="season-length">
              Typical Frost-free season: {calendar.seasonLengthDays} days
            </p>
          ) : null}
        </>
      ) : (
        <p className="help">{unavailableNote}</p>
      )}
    </section>
  );
}
