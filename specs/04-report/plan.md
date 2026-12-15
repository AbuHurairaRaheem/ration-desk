# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `getMonthlyReport(month)` in `lib/ration-desk.ts` to aggregate distributions for the given `YYYY-MM` month. Count families served, sum by area (all 5 present), sum stock used (all 5 present), and compute eligible families not served in registration order. Add a small pure CSV formatter function (in lib or a small helper) that takes report + family lookup data and returns CSV text; UI triggers download. UI shows month picker, stats/tables, not-served list, and Download CSV button.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | getMonthlyReport aggregation |
| `lib/report-csv.ts` | new | Pure CSV formatting for report (no DOM) |
| `tests/04-report.test.ts` | new | Tests for R22–R26 |
| `app/report/page.tsx` | new | Report screen + CSV download |

## 3. Data
Reads `families` and `distributions` from DeskData. No new persisted fields.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport` | month string | `MonthlyReport` | R22-R25 |
| `formatMonthlyReportCsv` | month, report, families | CSV string | R26 |

## 5. Screens
- Report page: month picker, families served stat, by-area table (all 5), stock-used table (all 5), not-served list (name + masked CNIC), Download CSV button.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a counts only selected month | R22-a | tests/04-report.test.ts |
| R23-a byArea includes all areas with zeros | R23-a | tests/04-report.test.ts |
| R24-a stockUsed matches package | R24-a | tests/04-report.test.ts |
| R24-b stockUsed sums multiple distributions | R24-b | tests/04-report.test.ts |
| R25-a notServed lists eligible not served | R25-a | tests/04-report.test.ts |
| R25-b notServed excludes non-eligible | R25-b | tests/04-report.test.ts |
| R22-b empty month returns zeros and eligible notServed | R22-b | tests/04-report.test.ts |
| R26-a CSV contains required sections | R26-a | tests/04-report.test.ts |

## 7. Risks
- Must include areas/items with zero values (easy to omit).
- notServed must be in registration order and contain CNICs (spec) while UI shows names+masked CNIC.
- CSV must be Excel-friendly (plain CSV, quoted fields where needed).
