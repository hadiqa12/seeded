# Seeded

Seeded is a garden calendar for home gardeners who want to timely manage seed-starting and sowing windows.

## First version

- The gardener enters a US ZIP code or Canadian postal code.
- Seeded shows which plants to sow when, based on location and frost dates.
- The first calendar uses the 166-plant catalog in `data/plants.json`.
- Variety names are shown. Sowing windows use species-level rules.
- ZIP+4 is accepted and looked up by the first five digits.
- A Canadian postal code is required in full and located by the first three characters.
- Frost dates are official 1991–2020 station dates.
- The calendar is a full plant list grouped by Open now, Upcoming, and Past.
- English only.
- Website only.
- No user accounts.

## Region

United States and Canada only, until a later decision expands coverage.

## Later, not now

- User accounts
- Reminders
- Saved gardens
- Month by Month gardening
- Android and iPhone apps

## Stack

- Next.js on Cloudflare Workers
- vinext adapter

## Team

Use the project subagents in `.cursor/agents/` and the skills in `.cursor/skills/`. `seeded-product` is the product manager for gardener jobs, scope, and success criteria. `seeded-ba` keeps requirements and acceptance checks. `seeded-gardener` reviews sowing advice from 50+ years of home-garden practice. `seeded-builder` implements the approved first version. `seeded-qa` tests it.
