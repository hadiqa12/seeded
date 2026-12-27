---
name: seeded-decisions
description: Decision-memo format for Seeded recommendations. Use when a Seeded agent compares options for stack, UX, garden data, MVP, or tests and must stop for the user to decide.
---

# Seeded decision memos

Use this shape for every recommendation. Do not implement from a memo until the user decides.

```markdown
# [Topic]

## Question
[The decision the user must make]

## Options
1. [Option A] — [what it is, cost, risk]
2. [Option B] — [what it is, cost, risk]

## Recommendation
[One option, and why it fits Seeded's first version]

## What you must decide
- [Decision 1]
- [Decision 2]

## Out of scope
- [What this memo does not cover]
```

## Rules

- Give at least two real options when a choice exists.
- Recommend one option. Do not leave the user with an unranked list.
- Keep the first version to location in, sowing calendar out, no accounts.
- Stack is Next.js on Cloudflare Workers with vinext unless the user reopens it.
