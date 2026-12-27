# Seeded calendar rules

First-version rules for the US and Canada sowing calendar.

## Inputs

- US ZIP code, including ZIP+4. Look up the first five digits. Keep leading zeros.
- Canadian postal code in full, with or without a space. Locate by the first three characters.

Reject empty, malformed, or out-of-region codes with a clear message.

## Location model

1. Resolve the code to a place in the United States or Canada.
2. Attach official 1991–2020 last spring frost and first fall frost dates for that place.
3. Compute plant windows from those frost dates and each species' offsets.

Frost dates are typical values, not guarantees. The calendar should say that weather varies.

## Catalog

Use `data/plants.json`. Show each plant's variety display name and scientific name.

Sowing windows are species-level. Varieties of the same species share a window until variety-specific sources exist.

## Plant events in the first version

For each plant, show the events that apply:

- Indoor start window, when the plant is usually started indoors
- Direct sow window, when the plant is usually sown outdoors
- Transplant window, when started plants usually go outdoors

Harvest dates, succession planting, and reminders are later work.

## Output

The gardener sees:

- The resolved location
- Frost dates used
- A full plant list grouped by Open now, Upcoming, and Past
- Variety name and scientific name
- Which windows are open now, upcoming, or past for the current date

## Caveats

- Microclimates, elevation, and urban heat can shift frost dates.
- Canadian postal codes and US ZIPs need separate validation.
- Plant windows must cite a source or be marked as draft until garden-data confirms them.
- Omit a plant for a place when the frost-free season is too short. Do not invent a substitute date.
