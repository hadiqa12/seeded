# Seeded

Seeded is a sowing calendar for home gardeners in the United States and Canada. Enter a ZIP code or Canadian postal code to see which plants to sow, based on official 1991–2020 frost dates.

## First version

- US ZIP codes, including ZIP+4
- Full Canadian postal codes, located by the first three characters
- 166-plant catalog with variety names and scientific names
- Species-level indoor start, direct sow, and transplant windows
- Plant list grouped by Open now, Upcoming, and Past

## Scripts

- `npm run dev` starts the vinext dev server
- `npm run build` builds the Cloudflare Worker output
- `npm run start` previews the built Worker locally

Frost lookup tables in `data/` are compiled from NOAA, ECCC, Census ZCTA, and GeoNames sources. Draft windows are marked in the calendar until garden-data confirms them.
