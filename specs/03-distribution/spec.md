# Spec: Distribution day

- Feature: 03 Distribution day
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day, volunteers give eligible families their monthly ration package. The system must prevent duplicate, ineligible, or stock-unsafe distributions and record a slip for each successful handout.

## 2. User stories
- As a volunteer, I want to give ration to an eligible family by CNIC, so that the handout is recorded correctly.
- As a volunteer, I want clear refusal reasons, so that I know why ration cannot be given.
- As a supervisor, I want review/not-eligible families blocked from receiving ration, so that rules are enforced.

## 3. Rules
- R16: Only eligible families get ration. Review and not-eligible families are refused with a clear message.
- R17: A CNIC that is not registered is refused.
- R18: A family gets ration only once a month.
- R19: The family gets the package for its size. If any item is not enough, refuse and change nothing.
- R20: Giving ration reduces the stock.
- R21: Every ration gets a slip number.

## 4. Acceptance criteria
- R16-a: Given an eligible family (4 members, income 20000) with enough stock, when ration is distributed on 2026-12-14, then it succeeds and returns a slip and package.
- R16-b: Given a review family (5 members, income 50000), when ration is distributed, then it is refused with a clear "review/supervisor" message and nothing changes.
- R16-c: Given a not-eligible family (1 member, income 20000), when ration is distributed, then it is refused with a clear "not eligible" message and nothing changes.
- R17-a: Given no family registered for CNIC "42101-9999999-9", when ration is distributed, then it is refused with "not registered" and nothing changes.
- R18-a: Given an eligible family already served in 2026-12, when ration is distributed again on 2026-12-20 for same CNIC, then it is refused and stock/slips unchanged.
- R18-b: Given an eligible family served on 2026-12-31, when ration is distributed on 2027-01-01, then it succeeds (new month).
- R19-a: Given an eligible family of 4 (Small package), when distributed with enough stock, then package is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R19-b: Given an eligible family of 5 (Large package), when distributed with enough stock, then package is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R19-c: Given enough stock except flour is 5 (needs 10 for Small), when distributed, then it is refused, stock unchanged, no slip created.
- R20-a: Given stock flour 30 rice 20 sugar 10 oil 10 daal 10 and an eligible family of 4, when distributed, then stock becomes flour 20 rice 15 sugar 8 oil 8 daal 8.
- R21-a: Given a successful distribution, then slip number is returned in format `SLIP-0001`.
- R21-b: Given one successful distribution (SLIP-0001) and one refused attempt, when the next distribution succeeds, then its slip is `SLIP-0002` (refused attempt did not consume a number).
- R15/R19-d: Given insufficient stock, when distribution is attempted, then stock remains exactly as before (never goes below 0).

## 5. Edge cases
- Distribution date must be valid `YYYY-MM-DD`; invalid date refused.
- Refusal order: not registered -> not eligible/review -> already served this month -> insufficient stock.
- A refusal never changes stock, distributions, or slip counter.
- Exactly-enough stock allows distribution and leaves 0 for that item.

## 6. Not included
- Deleting/editing distributions.
- Printing the slip (screen shows it).
- SMS/WhatsApp notifications.

## 7. Questions and client answers
> Part 5 client meeting removed. Lead decisions recorded here.

| Question | Leadâ€™s decision (answer) |
|---|---|
| What does â€œonce a monthâ€ mean? 31 Dec then 1 Jan? | Once per calendar month of the distribution date (`YYYY-MM`). 2026-12-31 then 2027-01-01 is allowed. |
| What does a slip number look like? Refused try uses a number? | `SLIP-0001`, increments on successful distribution only. Refused attempts do not consume a number. |
| Which check comes first? | Not registered â†’ not eligible/review â†’ already served this month â†’ insufficient stock. |
| Date format? | Valid `YYYY-MM-DD`. |

## 8. Change log
- v1 (2026-12-14): first version (lead decisions replace removed client meeting).

