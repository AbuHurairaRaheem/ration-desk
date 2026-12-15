# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` in `lib/ration-desk.ts` using existing state. Validate date, then check refusal order (not registered, status, already served this month, insufficient stock). On success, deduct package items from stock, generate slip from `nextSlip`, record distribution, increment slip counter, return slip + package. Refusals return clear errors and mutate nothing. UI provides CNIC/date form, shows slip or error, and updates stock/low-stock display.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | distribute logic, slip generation, month check |
| `tests/03-distribution.test.ts` | new | Tests for R16–R21 |
| `app/distribution/page.tsx` | new | Distribution screen (form, slip, refusal message, stock summary) |

## 3. Data
Adds `distributions` records and `nextSlip` (already in DeskData). Distribution record: `{ cnic, date, month, slip, packageSize, items }`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute` | cnic, date (YYYY-MM-DD) | `Result<{slip, package}>` | R15-R21 |

## 5. Screens
- Distribution page: CNIC input, date input (default today), Give ration button. Success shows slip (number, family name, masked CNIC, area, date, package size, 5 amounts). Refusal shows reason. Shows current stock/low warning summary.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a eligible family receives ration | R16-a | tests/03-distribution.test.ts |
| R16-b review family refused | R16-b | tests/03-distribution.test.ts |
| R16-c not-eligible family refused | R16-c | tests/03-distribution.test.ts |
| R17-a unregistered CNIC refused | R17-a | tests/03-distribution.test.ts |
| R18-a same month second attempt refused | R18-a | tests/03-distribution.test.ts |
| R18-b next month allowed | R18-b | tests/03-distribution.test.ts |
| R19-a small package for family of 4 | R19-a | tests/03-distribution.test.ts |
| R19-b large package for family of 5 | R19-b | tests/03-distribution.test.ts |
| R19-c insufficient stock refuses and changes nothing | R19-c | tests/03-distribution.test.ts |
| R20-a stock reduced by package | R20-a | tests/03-distribution.test.ts |
| R21-a slip format SLIP-0001 | R21-a | tests/03-distribution.test.ts |
| R21-b refused attempt does not consume slip number | R21-b | tests/03-distribution.test.ts |

## 7. Risks
- Slip counter must not advance on refusal.
- Month comparison must use calendar month (YYYY-MM), not 30-day window.
- Must not partially deduct stock when one item is missing.
