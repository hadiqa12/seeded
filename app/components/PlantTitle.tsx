export function PlantTitle({
  displayName,
  scientificName,
  asHeading = false,
}: {
  displayName: string;
  scientificName: string;
  asHeading?: boolean;
}) {
  if (asHeading) {
    return (
      <h1 className="plant-title">
        <span className="plant-name">{displayName}</span>
        <span className="plant-sci">{scientificName}</span>
      </h1>
    );
  }

  return (
    <span className="plant-title">
      <span className="plant-name">{displayName}</span>
      <span className="plant-sci">{scientificName}</span>
    </span>
  );
}
