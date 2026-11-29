# Local catalog pilot — 10 manual test cases

Status: Synthetic evaluation input, created at the owner's request. Not product requirements or Testiny records.
Source version: 1. Local case IDs below belong only to this pilot.
Purpose: Exercise intake, Playwright implementation, verification and independent review on a bounded related batch.
Target: Proposed local demo catalog only. No Bitcasino, Sportsbet, remote providers, credentials or real money.

## Shared contract and preconditions

Each case starts from a fresh catalog. Four entries appear in this exact order:

| Title | Category |
| --- | --- |
| Aurora Demo | Slots |
| Harbor Demo | Tables |
| Comet Demo | Slots |
| Meadow Demo | Tables |

The search field is labelled `Search catalog`. Search trims surrounding whitespace and matches a case-insensitive title substring. Category field: `Category`, options `All`, `Slots`, `Tables`, default `All`. Search and category filters use AND. `Clear search` clears only the query. Zero matches display `No matching titles` and no cards.
Each card has an `Open preview` button. It opens a local accessible dialog named after the selected title, showing `Preview only — no game session`. `Close preview` dismisses the dialog and returns focus to its originating button. There is no game engine, remote session creation, account or monetary API. Dataset, expected outcomes and UI contract are frozen before implementation.
No fixed sleeps, retries, external network calls or account setup. One browser, one worker, one run; a separate reviewer may repeat the same bounded run if authorized. Pilot timing measures workflow/execution duration, not product performance or load.

## PILOT-001 — Initial catalog
Steps: Open the local catalog without changing controls.
Expected: Exactly Aurora Demo, Harbor Demo, Comet Demo, Meadow Demo in that order; query empty; category All; no empty-state message or open preview.

## PILOT-002 — Exact-title search
Steps: Enter `Aurora Demo` in Search catalog.
Expected: Exactly Aurora Demo; no other cards or empty-state message.

## PILOT-003 — Case-insensitive search
Steps: Enter `hArBoR dEmO`.
Expected: Exactly Harbor Demo; no empty-state message.

## PILOT-004 — Substring search
Steps: Enter `met`.
Expected: Exactly Comet Demo; no empty-state message.

## PILOT-005 — Trim surrounding whitespace
Steps: Enter `  Meadow Demo  `.
Expected: Exactly Meadow Demo; no empty-state message. Trimming applies to matching; no assumption about rewriting the displayed input value.

## PILOT-006 — No match
Steps: Enter `Unknown title`.
Expected: Zero cards and visible exact message `No matching titles`; no preview dialog opens.

## PILOT-007 — Category filter
Steps: Select Slots in Category.
Expected: Exactly Aurora Demo, Comet Demo in that order; query remains empty; no empty-state message.

## PILOT-008 — Search and category intersection
Steps: Enter `Harbor`; select Slots.
Expected: Zero cards and visible exact message `No matching titles`. A matching title in another category must not bypass the selected filter.

## PILOT-009 — Clear search preserves category
Steps: Select Tables; enter `Harbor`; confirm Harbor Demo is the only card; click Clear search.
Expected: Query empty; Category still Tables; exactly Harbor Demo, Meadow Demo in that order; no empty-state message.

## PILOT-010 — Safe preview lifecycle
Steps: Click Open preview on Comet Demo; inspect dialog; click Close preview.
Expected while open: Dialog accessible name Comet Demo, exact preview-only notice, no game/session action. After close: dialog hidden, focus on Comet Demo's Open preview button, all four catalog entries unchanged. Local-only runtime must block external network access independently of these UI assertions.
