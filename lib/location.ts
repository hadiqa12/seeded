import type { Country } from "./types";

const US_ZIP = /^(\d{5})(?:-(\d{4}))?$/;
const CA_POSTAL = /^([ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z])[ -]?(\d[ABCEGHJ-NPRSTV-Z]\d)$/i;
const CA_FSA_ONLY = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/i;

export type ParsedLocation =
  | { ok: true; country: Country; input: string; lookupCode: string }
  | { ok: false; error: string };

export function parseLocation(raw: string | null | undefined): ParsedLocation {
  const input = (raw ?? "").trim();
  if (!input) {
    return { ok: false, error: "Enter a US ZIP code or Canadian postal code." };
  }

  const zipMatch = input.match(US_ZIP);
  if (zipMatch) {
    return {
      ok: true,
      country: "US",
      input,
      lookupCode: zipMatch[1],
    };
  }

  if (CA_FSA_ONLY.test(input.replace(/\s+/g, ""))) {
    return {
      ok: false,
      error: "Enter the full Canadian postal code, including the last three characters.",
    };
  }

  const postalMatch = input.match(CA_POSTAL);
  if (postalMatch) {
    const fsa = postalMatch[1].toUpperCase();
    const ldu = postalMatch[2].toUpperCase();
    return {
      ok: true,
      country: "CA",
      input: `${fsa} ${ldu}`,
      lookupCode: fsa,
    };
  }

  return {
    ok: false,
    error: "Enter a 5-digit US ZIP code or a full Canadian postal code.",
  };
}
