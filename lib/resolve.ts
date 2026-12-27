import { lookupFrost } from "./frost";
import { parseLocation } from "./location";
import type { LocationMatch } from "./types";

export type ResolveResult =
  | { ok: true; match: LocationMatch }
  | { ok: false; error: string };

export function resolveLocation(raw: string | null | undefined): ResolveResult {
  const parsed = parseLocation(raw);
  if (!parsed.ok) return parsed;

  const frost = lookupFrost(parsed.country, parsed.lookupCode);
  if (!frost) {
    return {
      ok: false,
      error:
        parsed.country === "US"
          ? "We could not find that ZIP code in the United States."
          : "We could not find that postal code in Canada.",
    };
  }

  return {
    ok: true,
    match: {
      country: parsed.country,
      input: parsed.input,
      lookupCode: parsed.lookupCode,
      frost,
    },
  };
}
