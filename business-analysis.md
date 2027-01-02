# Seeded business analysis

A BA would lock the problem, users, scope, rules, and proof of done before more build work. Seeded grew by request. Use this as the working BA pack.

## Problem

Home gardeners miss indoor start, direct sow, and transplant windows because dates depend on local frost.

## Users

- Primary: home gardener in the US or Canada, often on a phone, no account.
- Owner: decides scope, data sources, and what ships.

## In scope now

- Location in: city, US ZIP / ZIP+4, full Canadian postal code.
- Sowing calendar out for the 166-plant catalog.
- Variety names, scientific names, species-level windows.
- Official 1991–2020 frost dates.
- Calendar, Add Seeds, weather, custom date notes, dark theme.
- Website only. English only. No accounts.

## Out of scope until decided

- Accounts, reminders, saved gardens, month-by-month plans, native apps.
- Regions outside the US and Canada.
- Variety-specific sowing dates.
- Harvest dates and succession planting.

## What a BA would have done, and what to do now

1. **Write the job.** One sentence: a gardener enters a place and sees what to sow today.
2. **Name the users and the owner.** Who uses it, who approves changes.
3. **Freeze scope.** Keep an in / out list. Every new request updates that list.
4. **Write requirements as rules.** Location lookup, frost source, window math, draft labels, too-short season.
5. **Write acceptance criteria.** Pass/fail checks a gardener or tester can run.
6. **Map the main flows.** Look up, calendar day, add seeds, invalid code, missing frost dates.
7. **Record assumptions.** Frost dates are typical, not a forecast. Microclimates can shift dates.
8. **Record data sources.** NOAA, ECCC, catalog, crop offsets. Unsourced windows stay draft.
9. **Log decisions.** Date, choice, why. Do not leave accounts or save-without-accounts open in chat only.
10. **Define done.** A change is done when acceptance checks pass on phone and desktop.
11. **Track change.** Request, scope impact, decision, shipped or deferred.
12. **Measure use.** Did the gardener get a usable calendar for a real ZIP or postal code?

## Acceptance checks

- Valid US ZIP and Canadian postal code return a place, frost dates, and sowing windows.
- A successful lookup opens the calendar, with the ZIP or postal code under the city name.
- ZIP+4 uses the first five digits. Canadian codes need the full code and locate by FSA.
- Empty, invalid, or out-of-region input fails with a clear message.
- Missing nearby frost dates do not invent dates.
- Open, upcoming, and past plants match today’s date.
- Indoor start, direct sow, and transplant show when they apply.
- Draft windows are marked.
- A too-short season omits a made-up later date.
- Calendar day click keeps the page in place.
- Phone and desktop both show readable windows.

## User stories

Working backlog: Jira `SEED`. This file is the scope and acceptance source. One story per gardener job. Phone and desktop both pass.

Jira keys: S1 `SEED-10`, S2 `SEED-11`, S3 `SEED-12`, S4 `SEED-13`, S5 `SEED-14`, S6 `SEED-15`, S7 `SEED-16`, S8 `SEED-17`, S9 `SEED-18`, S10 `SEED-19`, S11 `SEED-20`, S12 `SEED-21`.

### S1 Look up a garden place

As a home gardener in the US or Canada  
I want to enter a city, ZIP code, ZIP+4, or full Canadian postal code  
So that Seeded can show sowing windows for my place

- A valid US ZIP, ZIP+4, unique city, or full Canadian postal code returns a place.
- ZIP+4 uses the first five digits. Leading zeros stay.
- A full Canadian postal code locates by the first three characters.
- A Canadian FSA alone asks for the full postal code.
- Empty, malformed, unknown, or ambiguous input fails with a clear message or asks for a suggestion.
- Phone and desktop both pass.

### S2 See frost dates for the place

As a home gardener  
I want to see the resolved place and official 1991–2020 frost dates  
So that I know which dates the calendar used

- The page shows the place name and region.
- A US ZIP shows the official 2023 USDA hardiness zone beside the city when the listing has one.
- A missing US zone, or a Canadian place, shows that the hardiness zone is not listed. Seeded does not invent a zone.
- The ZIP or postal code shows under the city name.
- Last spring frost and first fall frost show when a nearby station exists.
- Typical frost-free season length shows when both frost dates exist.
- Frost dates are typical values, not a forecast.
- A successful lookup opens the sowing calendar.
- Phone and desktop both pass.

### S3 See what to sow today

As a home gardener  
I want the 166-plant list grouped Open now, Upcoming, and Past  
So that I know what to sow today

- The list uses the 166-plant catalog.
- Each plant shows variety name and scientific name.
- Groups match today’s date for that place.
- Phone and desktop both pass.

### S4 Open a plant’s sowing windows

As a home gardener  
I want to open a plant and see indoor start, direct sow, and transplant windows  
So that I know how and when to sow that plant

- Variety name and scientific name show.
- Indoor start, direct sow, and transplant show when they apply.
- Windows are species-level. Varieties of the same species share a window.
- Phone and desktop both pass.

### S5 Plan sowing on the month calendar

As a home gardener  
I want to use the month calendar, move months, and open a day  
So that I can plan sowing by date

- Each day can show how many plants to sow.
- Opening a day shows that day’s plants.
- Clicking a date keeps the page in place.
- Previous month and next month work.
- Phone and desktop both pass.

### S6 Place my seeds on sowing dates

As a home gardener  
I want to add seeds I want to grow  
So that Seeded places catalog matches on their sowing dates

- Plant name is required. Scientific name is optional.
- Catalog matches show indoor start, direct sow, and transplant dates.
- A plant outside the catalog shows no invented dates.
- The seed list stays on this browser.
- Phone and desktop both pass.

### S7 See near-term weather

As a home gardener  
I want a 10-day forecast for the place  
So that I can check weather beside sowing dates

- US places show °F. Canadian places show °C.
- Calendar days can show a weather icon when forecast data exists.
- If weather is unavailable, the sowing calendar still works and the page says weather is unavailable.
- Weather is a forecast. Frost dates stay separate.
- Phone and desktop both pass.

### S8 Mark my own dates

As a home gardener  
I want to add or remove a seed or plant note on a calendar date  
So that I can mark my own dates on this browser

- Plant name is required. Scientific name is optional.
- The note stays on this browser for that place and date.
- The note can be removed.
- Phone and desktop both pass.

### S9 Switch theme

As a home gardener  
I want to switch light and dark theme  
So that I can read the calendar in the garden or at night

- The theme control switches light and dark.
- The choice stays on this browser.
- Phone and desktop both pass.

### S10 Read windows on a phone

As a home gardener  
I want plant cards and short month names  
So that sowing windows stay readable on a phone

- Each plant on a calendar day is its own card.
- Card dates use short month names such as Jan 4, 2027.
- Indoor start, direct sow, and transplant dates are visible without a Show sowing windows control.
- Phone and desktop both pass.

### S11 Trust the dates shown

As a home gardener  
I want draft windows marked, and a too-short season to omit a made-up date  
So that I am not shown unsourced or invented dates as confirmed

- Unsourced windows are marked draft.
- If the frost-free season is too short, Seeded does not invent a later date.
- Missing nearby frost dates do not invent dates.
- Phone and desktop both pass.

### S12 Understand a failed lookup

As a home gardener  
I want a clear message when the place is invalid, or when frost dates are missing  
So that I know why a calendar cannot be shown

- Empty input asks for a city or ZIP code.
- Unknown ZIP or postal code says it could not be found.
- Missing frost dates say sowing windows cannot be placed.
- Phone and desktop both pass.

## Open decisions

| Decision | Status |
| --- | --- |
| User accounts | Not decided. Memo only. |
| Save without accounts | Not decided. Memo only. |
| Frost information page | Later. |
| Reminders, saved gardens, apps | Later. |

## Next BA actions

1. Confirm the current in-scope list above is still true.
2. Close or defer the two open save/account decisions.
3. Retest S1–S12 before each deploy.
4. Log each new request as in scope, later, or rejected.
5. Keep Jira `SEED` and this file in sync when a story changes.
