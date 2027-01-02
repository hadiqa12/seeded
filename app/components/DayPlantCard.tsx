import { FrostLabel } from "@/app/components/FrostLabel";
import { PlantTitle } from "@/app/components/PlantTitle";
import { SowWindows } from "@/app/components/SowWindows";
import type { CalendarPlant } from "@/lib/types";

export function DayPlantCard({
  plant,
  dateLabel,
}: {
  plant: CalendarPlant;
  dateLabel: string;
}) {
  return (
    <article className="plant-card">
      <p className="plant-card-date">{dateLabel}</p>
      <PlantTitle displayName={plant.displayName} scientificName={plant.scientificName} />
      <FrostLabel frostSensitive={plant.frostSensitive} />
      {plant.windowStatus === "draft" ? <span className="draft">Draft window</span> : null}
      <SowWindows plant={plant} stacked />
    </article>
  );
}
