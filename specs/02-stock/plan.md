# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add stock rules to `lib/ration-desk.ts` (already the contract home). `addStock` validates item name and whole-number quantity > 0, then increases stock. `getStock` returns current amounts. `getLowStockItems` returns items whose stock is below the Large-package amount (lead decision). Package sizes are constants used by distribution later. UI page shows add form, stock table with units, low-stock warning, and the two package definitions.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | addStock/getStock/getLowStockItems + package constants |
| `tests/02-stock.test.ts` | new | Tests for R11–R15 |
| `app/stock/page.tsx` | new | Stock screen (add form, table, warning, package info) |

## 3. Data
Uses `stock` in `DeskData`: `{ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }` (numbers are whole kg/litres).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock` | item string, quantity number | `Result` | R11,R12,R15 |
| `getStock` | none | `Record<Item, number>` | R11 |
| `getLowStockItems` | none | `Item[]` | R14 |

## 5. Screens
- Stock page: form (item dropdown of 5, quantity) + Add stock button; table of all 5 items with amount and unit; warning banner listing low items; Small/Large package reference table.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a new desk starts at zero stock | R11-a | tests/02-stock.test.ts |
| R12-a add valid stock increases amount | R12-a | tests/02-stock.test.ts |
| R12-b adding stock accumulates | R12-b | tests/02-stock.test.ts |
| R12-c quantity 0 refused | R12-c | tests/02-stock.test.ts |
| R12-d negative quantity refused | R12-d | tests/02-stock.test.ts |
| R12-e decimal quantity refused | R12-e | tests/02-stock.test.ts |
| R12-f unknown item refused | R12-f | tests/02-stock.test.ts |
| R14-a low items listed when below threshold | R14-a | tests/02-stock.test.ts |
| R14-b exactly at threshold is not low | R14-b | tests/02-stock.test.ts |
| R14-c just below threshold is low | R14-c | tests/02-stock.test.ts |

## 7. Risks
- Threshold definition ambiguity — resolved by lead decision (below Large-package amount).
- Refused add must not change stock — asserted in tests.
- UI must show units (kg/litres) clearly.
