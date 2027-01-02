---
name: seeded
description: Shared Seeded product brief, glossary, calendar rules, and how to invoke the Seeded build team. Use when working on Seeded, the garden sowing calendar, frost dates, ZIP or postal-code lookup, or any Seeded agent task.
---

# Seeded

Read [calendar.md](calendar.md) for first-version calendar rules and US/Canada location assumptions.

## Product

Seeded helps home gardeners sow on time. The first version takes a US ZIP or Canadian postal code and returns a sowing calendar for the 166-plant catalog in `data/plants.json`. No accounts. Website only.

## Glossary

- **Sow**: put seed in soil, indoors or outdoors.
- **Indoor start**: sow in trays or pots before outdoor planting.
- **Direct sow**: sow seed in the garden bed.
- **Transplant**: move a started plant outdoors.
- **Last spring frost**: typical last frost date in spring. Tender plants wait until after this date.
- **First fall frost**: typical first frost date in autumn. Used for late-season windows.
- **Sowing window**: the date range when a plant should be sown for that location.
- **Species-level window**: one sowing rule shared by varieties of the same species.

## Team

| Agent | Use for |
| --- | --- |
| `seeded-lead` | Decision rounds and collecting recommendations |
| `seeded-ba` | Requirements, acceptance checks |
| `seeded-product` | Product manager: gardener jobs, MVP, priority, success criteria |
| `seeded-architect` | Calendar engine, location lookup, data shape |
| `seeded-designer` | Location-in / calendar-out UX and visual direction |
| `seeded-garden-data` | Frost dates, plant windows, data sources |
| `seeded-gardener` | 50+ years of home-garden practice and sowing judgment |
| `seeded-builder` | Implementation of the approved first version |
| `seeded-qa` | Test plan, calendar correctness, accessibility |

Decision memos follow the `seeded-decisions` skill.

## Constraints

- Stack is Next.js on Cloudflare Workers with vinext.
- Do not add accounts, reminders, saved gardens, or native apps in the first version.
- Keep recommendations specific to US and Canada.
- Show variety names and scientific names. Compute windows at species level.
- Mark unsourced sowing windows as draft.
