export type Country = "US" | "CA";

export type PlantType = "vegetable" | "herb" | "flower" | "cover-crop" | "other";

export type WindowKind = "indoorStart" | "directSow" | "transplant";

export type WindowStatus = "open" | "upcoming" | "past";

export type PlantStatus = "open" | "upcoming" | "past" | "none" | "too-short";

export type Plant = {
  id: string;
  displayName: string;
  scientificName: string;
  type: PlantType;
  notes?: string;
  caution?: string;
};

export type FrostRecord = {
  code: string;
  placeName: string;
  region: string;
  lastSpringFrost: string | null;
  firstFallFrost: string | null;
  stationName: string | null;
  stationId: string | null;
  stationDistanceKm: number | null;
};

export type LocationMatch = {
  country: Country;
  input: string;
  lookupCode: string;
  frost: FrostRecord;
};

export type SpeciesEvent = {
  anchor: "lastSpringFrost";
  startOffsetDays: number;
  endOffsetDays: number;
};

export type SpeciesWindow = {
  status: "sourced" | "draft";
  frostSensitive: boolean;
  source: string | null;
  notes?: string;
  events: Partial<Record<WindowKind, SpeciesEvent>>;
};

export type ComputedWindow = {
  kind: WindowKind;
  label: string;
  start: string;
  end: string;
  status: WindowStatus;
};

export type CalendarPlant = Plant & {
  windowStatus: "sourced" | "draft" | "none";
  source: string | null;
  windowNotes?: string;
  frostSensitive: boolean;
  plantStatus: PlantStatus;
  windows: ComputedWindow[];
};

export type CalendarResult = {
  country: Country;
  input: string;
  lookupCode: string;
  placeName: string;
  region: string;
  hardinessZone: string | null;
  today: string;
  lastSpringFrost: string | null;
  firstFallFrost: string | null;
  lastSpringFrostDate: string | null;
  firstFallFrostDate: string | null;
  stationName: string | null;
  stationDistanceKm: number | null;
  frostAvailable: boolean;
  seasonYear: number | null;
  seasonLengthDays: number | null;
  plants: CalendarPlant[];
};
