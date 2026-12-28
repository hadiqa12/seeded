import { lookupFrost } from "./frost";
import { parseLocation } from "./location";
import { resolveCityName } from "./suggest";
import type { LocationMatch } from "./types";

export type ResolveResult =
  | { ok: true; match: LocationMatch }
  | { ok: false; error: string };

function matchFromLookup(
  country: "US" | "CA",
  input: string,
  lookupCode: string,
): ResolveResult {
  const frost = lookupFrost(country, lookupCode);
  if (!frost) {
    return {
      ok: false,
      error:
        country === "US"
          ? "We could not find that ZIP code in the United States."
          : "We could not find that postal code in Canada.",
    };
  }

  return {
    ok: true,
    match: {
      country,
      input,
      lookupCode,
      frost,
    },
  };
}

export function resolveLocation(raw: string | null | undefined): ResolveResult {
  const input = (raw ?? "").trim();
  if (!input) {
    return { ok: false, error: "Enter a city or ZIP code." };
  }

  const parsed = parseLocation(input);
  if (parsed.ok) {
    return matchFromLookup(parsed.country, parsed.input, parsed.lookupCode);
  }

  const fsa = input.replace(/\s+/g, "").toUpperCase();
  if (/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/.test(fsa) && lookupFrost("CA", fsa)) {
    return matchFromLookup("CA", fsa, fsa);
  }

  const city = resolveCityName(input);
  if (city) {
    return matchFromLookup(city.country, city.label, city.code);
  }

  return {
    ok: false,
    error: "Enter a city or ZIP code, or pick a suggestion from the list.",
  };
}
