# Seeded product manager approach

A product manager decides what Seeded should be for the gardener, what ships first, and how to judge that the calendar is useful. Use `business-analysis.md` for requirements and acceptance checks.

## Step 1. Name the gardener problem

Home gardeners miss indoor start, direct sow, and transplant windows because the dates depend on local frost.

## Step 2. Name the users and the owner

- Primary user: a home gardener in the US or Canada, often on a phone, with no account.
- Owner: the person who approves scope, data sources, and what ships.

## Step 3. Write the product promise

A gardener enters a place and sees what to sow when.

First version: US ZIP or Canadian postal code in, 166-plant sowing calendar out, website only, English only, no accounts.

## Step 4. Freeze first-version scope

In now:

- Location lookup, official 1991–2020 frost dates, and sowing windows
- Calendar, Add Seeds, weather, custom date notes, dark theme

Later, until decided:

- Accounts, reminders, saved gardens, month-by-month plans, native apps
- Regions outside the US and Canada

## Step 5. Write success criteria

- A gardener can enter a valid code and see which plants to sow when.
- Open, upcoming, and past windows are obvious for today.
- Invalid or out-of-region codes fail clearly.
- Phone and desktop both give a usable calendar.

## Step 6. Rank the backlog

Ship the gardener job first: look up a place, see frost dates, see windows, use the calendar. Later ideas wait until the owner decides they serve that job.

## Step 7. Judge each new request

Ask:

1. Does this help a gardener sow on time?
2. Does it belong in the current version, later, or rejected?
3. What gardener outcome would prove it worked?

Then send the request to the BA for rules and acceptance checks.

## Step 8. Park later features

Accounts, save-without-accounts, reminders, saved gardens, and native apps stay later until the owner chooses them.

## Step 9. Check the live product

After a release, confirm a real ZIP or postal code still returns a usable sowing calendar on phone and desktop.

## Step 10. Decide what comes next

Keep one short list: now, later, waiting on a decision.

## Current product actions

1. Confirm the first-version promise still holds.
2. Close or defer accounts and save-without-accounts.
3. Rank any new calendar request against the gardener job before build.
