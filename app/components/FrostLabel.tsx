import { frostLabel } from "@/lib/format";

export function FrostLabel({ frostSensitive }: { frostSensitive: boolean }) {
  return (
    <span className={frostSensitive ? "frost-sensitive" : "frost-tolerant"}>
      {frostLabel(frostSensitive)}
    </span>
  );
}
