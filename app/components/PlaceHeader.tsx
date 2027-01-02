import { FrostCard } from "@/app/components/FrostCard";
import { formatPlace } from "@/lib/format";
import type { CalendarResult } from "@/lib/types";
import { hardinessZoneLabel } from "@/lib/zone";

export function PlaceHeader({
  calendar,
  unavailableNote,
  extra,
}: {
  calendar: CalendarResult;
  unavailableNote: string;
  extra?: string;
}) {
  const codeLabel =
    calendar.country === "US" ? `ZIP ${calendar.lookupCode}` : calendar.input;

  return (
    <header className="hero compact">
      <h1>
        {formatPlace(calendar.placeName, calendar.region)}
        <span className="place-zone">
          {hardinessZoneLabel(calendar.country, calendar.hardinessZone)}
        </span>
      </h1>
      <p className="place-code">{codeLabel}</p>
      <FrostCard calendar={calendar} unavailableNote={unavailableNote} />
      {extra ? <p className="lede">{extra}</p> : null}
    </header>
  );
}
