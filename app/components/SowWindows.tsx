import { formatShortWindowRange, windowLabel } from "@/lib/format";
import type { CalendarPlant, WindowKind } from "@/lib/types";

const TABLE_KINDS: WindowKind[] = ["indoorStart", "directSow", "transplant"];

export function SowWindows({
  plant,
  stacked = false,
}: {
  plant: CalendarPlant;
  stacked?: boolean;
}) {
  return (
    <>
      {stacked ? null : (
        <div className="sow-table-wrap sow-table-desktop">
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
                      {window ? formatShortWindowRange(window.start, window.end) : "—"}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <dl className={stacked ? "sow-windows sow-windows-stacked" : "sow-windows"}>
        {TABLE_KINDS.map((kind) => {
          const window = plant.windows.find((item) => item.kind === kind);
          return (
            <div className="sow-window" key={kind}>
              <dt>{windowLabel(kind)}</dt>
              <dd>{window ? formatShortWindowRange(window.start, window.end) : "—"}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
