# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk needs a monthly summary of who was helped, where, how much stock was used, and which eligible families were missed, so staff can plan and report.

## 2. User stories
- As a supervisor, I want to see how many families were served in a month, so that I can report impact.
- As a volunteer, I want to see area-wise counts and stock used, so that I can plan next month's distribution.
- As a supervisor, I want to see eligible families not served, so that we can follow up.

## 3. Rules
- R22: How many families got ration in a month.
- R23: How many families got ration in each area (show every area, even 0).
- R24: How much of each item was used in that month.
- R25: Which eligible families did not get ration in that month.
- R26: Download the report as a CSV file.

## 4. Acceptance criteria
- R22-a: Given 2 successful distributions in 2026-12 and 1 in 2027-01, when report for 2026-12 is requested, then familiesServed is 2.
- R23-a: Given 1 family served in Orangi and 1 in Lyari in 2026-12, when report for 2026-12 is requested, then byArea shows Orangi 1, Lyari 1, and Naya Nazimabad/Korangi/Malir 0.
- R24-a: Given one Small-package distribution (flour 10,rice 5,sugar 2,oil 2,daal 2) in 2026-12, when report for 2026-12 is requested, then stockUsed equals that package.
- R24-b: Given two Small-package distributions in 2026-12, then stockUsed is doubled (flour 20,rice 10,sugar 4,oil 4,daal 4).
- R25-a: Given two eligible families registered (A then B) and only A served in 2026-12, when report for 2026-12 is requested, then notServed contains B's CNIC.
- R25-b: Given an eligible family and a review family not served, when report requested, then notServed contains only the eligible family's CNIC (not the review one).
- R25-c: notServed CNICs are listed in the order families were registered.
- R22-b: Given no distributions in 2026-11, when report for 2026-11 is requested, then familiesServed is 0, all areas 0, all stockUsed 0, and notServed lists eligible registered families.
- R26-a: Given a month report, when exported as CSV, then the CSV contains month, families served, all 5 areas (even 0), all 5 stock-used items, and not-served eligible families (name + masked CNIC).

## 5. Edge cases
- Month format must be `YYYY-MM`; invalid month returns empty/zero report shape.
- Distributions from other months must not be counted.
- Areas/items with no activity still appear with 0.
- notServed uses eligible families only.

## 6. Not included
- Charts/graphs.
- Editing past distributions.
- PDF export (CSV only).

## 7. Questions and client answers
> Part 5 client meeting removed. Lead decisions recorded here.

| Question | Leadâ€™s decision (answer) |
|---|---|
| What should the CSV contain? | Month, families served, by-area table (all 5 areas, even 0), stock-used table (all 5 items), and not-served eligible families (name + masked CNIC). Opens in Excel. |
| Month with no rations? | Show zeros for counts/stock and list all eligible families as not served. |

## 8. Change log
- v1 (2026-12-14): first version (lead decisions replace removed client meeting).

