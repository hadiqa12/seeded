import { FrostLabel } from "@/app/components/FrostLabel";
import { formatMonthDay, formatShortWindowRange, windowLabel } from "@/lib/format";
import type { CalendarPlant, CalendarResult, WindowKind } from "@/lib/types";

const TABLE_KINDS: WindowKind[] = ["indoorStart", "directSow", "transplant"];

export function PlantSowingDetails({
  plant,
  calendar,
  heading = "h4",
}: {
  plant: CalendarPlant;
  calendar: CalendarResult;
  heading?: "h2" | "h4";
}) {
  const Heading = heading;
  return (
    <div className="plant-details">
      <FrostLabel frostSensitive={plant.frostSensitive} />
      {plant.notes ? <p className="help">{plant.notes}</p> : null}
      {plant.caution ? <p className="caution">{plant.caution}</p> : null}

      <Heading>Sowing windows</Heading>
      <p className="help">
        Windows are species-level. Varieties of {plant.scientificName} share these dates until
        variety-specific sources exist.
      </p>
      {calendar.frostAvailable ? (
        <p className="help">
          Last spring frost {formatMonthDay(calendar.lastSpringFrost!, calendar.country)}. First fall frost {formatMonthDay(calendar.firstFallFrost!, calendar.country)}.
        </p>
      ) : (
        <p className="help">
          Official frost dates are unavailable for this place, so sowing windows cannot be computed.
        </p>
      )}

      {plant.windows.length > 0 ? (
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
            </tbody>
          </table>
        </div>
      ) : (
        <p className="help">
          {plant.plantStatus === "too-short"
            ? `The frost-free season is too short for this plant here${
                calendar.seasonLengthDays != null ? ` (${calendar.seasonLengthDays} days)` : ""
              }. Seeded does not invent a later date.`
            : "No sourced sowing window is available for this plant yet."}
        </p>
      )}

      {plant.windowStatus === "draft" ? (
        <p className="draft-note">
          Draft window
          {plant.source ? `, based on ${plant.source}` : ""}.
          {plant.windowNotes ? ` ${plant.windowNotes}` : ""}
        </p>
      ) : plant.source ? (
        <p className="help">Source: {plant.source}.</p>
      ) : null}
    </div>
  );
}
