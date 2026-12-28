export const SEED_LIST_KEY = "seeded-seed-list";
export const SEED_LIST_EVENT = "seeded-seed-list-changed";

export type SavedSeed = {
  id: string;
  plant: string;
  scientificName?: string;
};

export function parseSeedListStore(raw: string | null): SavedSeed[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedSeed => {
        if (!item || typeof item !== "object") return false;
        const seed = item as SavedSeed;
        return typeof seed.id === "string" && typeof seed.plant === "string" && seed.plant.trim().length > 0;
      })
      .map((seed) => ({
        id: seed.id,
        plant: seed.plant.trim(),
        scientificName: seed.scientificName?.trim() || undefined,
      }));
  } catch {
    return [];
  }
}
