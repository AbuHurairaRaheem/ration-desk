# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement all Family rules inside `lib/ration-desk.ts` as pure functions (no React/storage). `createRationDesk` will hold in-memory state (families, stock, distributions, slip counter) and return the contract methods. `registerFamily` validates input (R1–R6), checks duplicate CNIC (R7), computes status by income-per-person (R8), and stores the family; it returns clear errors and saves nothing on failure (R10). `maskCnic` formats CNIC for display (R9). The Families page uses the desk + `localStorage` to persist/load data and shows a form, result/error, and a masked list.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implement `maskCnic`, `createRationDesk`, validation, status calculation, in-memory store |
| `tests/01-families.test.ts` | new | Tests for R1–R10 acceptance criteria |
| `app/families/page.tsx` | new | Families screen (form, status/error, list with masked CNIC) |
| `app/lib/desk-storage.ts` | new | Small client-side helper to load/save `DeskData` in localStorage (UI only) |
| `app/components/Nav.tsx` | new | Shared menu links to all pages |
| `app/layout.tsx` | changed | Include nav/layout shell |
| `app/globals.css` | changed | Simple readable styling |

## 3. Data
`DeskData` (stored as JSON in localStorage under a fixed key) will hold:
```ts
{
  families: [
    { name: "Rashid Ali", cnic: "42101-1234567-1", phone: "03001234567", area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  distributions: [
    { cnic: "42101-1234567-1", date: "2026-12-14", month: "2026-12", slip: "SLIP-0001", packageSize: "Small", items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ],
  nextSlip: 1
}
```
Feature 1 uses `families`; other fields are initialized for later features.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic` | `cnic` string | masked string `42101-*******-1` | R9 |
| `createRationDesk(saved?)` | optional `DeskData` | `RationDesk` | contract; isolated state |
| `registerFamily` | `FamilyInput` | `{ok:true,status}` or `{ok:false,error}` | R1-R8, R10 |
| `getFamily` | `cnic` | `Family` or `undefined` | R7 lookup |

(Validation/status helpers are internal to the module.)

## 5. Screens
- **Families page** (`/families`): form fields name, CNIC, phone, area (dropdown of 5), members, monthly income, Register button. Shows success status (eligible/review/not eligible) or clear error. Shows a list/table of registered families: name, masked CNIC, area, members, status. Data persists after refresh via localStorage.
- **Shared nav**: links to Home, Families, Stock, Distribution, Report.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a missing head name is refused | R1-a | tests/01-families.test.ts |
| R2-a CNIC without dashes is refused | R2-a | tests/01-families.test.ts |
| R2-b valid CNIC format accepted | R2-b | tests/01-families.test.ts |
| R3-a 10-digit phone refused | R3-a | tests/01-families.test.ts |
| R3-b 11-digit 03 phone accepted | R3-b | tests/01-families.test.ts |
| R3-c phone not starting 03 refused | R3-c | tests/01-families.test.ts |
| R4-a area outside list refused | R4-a | tests/01-families.test.ts |
| R4-b valid area accepted | R4-b | tests/01-families.test.ts |
| R5-a members 1 accepted (boundary) | R5-a | tests/01-families.test.ts |
| R5-b members 20 accepted (boundary) | R5-b | tests/01-families.test.ts |
| R5-c members 0 refused | R5-c | tests/01-families.test.ts |
| R5-d members 21 refused | R5-d | tests/01-families.test.ts |
| R5-e members 2.5 refused | R5-e | tests/01-families.test.ts |
| R6-a income 0 accepted | R6-a | tests/01-families.test.ts |
| R6-b negative income refused | R6-b | tests/01-families.test.ts |
| R6-c decimal income refused | R6-c | tests/01-families.test.ts |
| R7-a duplicate CNIC refused, original unchanged | R7-a | tests/01-families.test.ts |
| R8-a 8000 per person = eligible | R8-a | tests/01-families.test.ts |
| R8-b 8000.2 per person = review | R8-b | tests/01-families.test.ts |
| R8-c 12000 per person = review | R8-c | tests/01-families.test.ts |
| R8-d 12001 per person = not eligible | R8-d | tests/01-families.test.ts |
| R8-e 1 member 8000 = eligible | R8-e | tests/01-families.test.ts |
| R8-f 8000.33 per person = review | R8-f | tests/01-families.test.ts |
| R9-a maskCnic hides middle | R9-a | tests/01-families.test.ts |
| R10-a invalid input saves nothing | R10-a | tests/01-families.test.ts |

## 7. Risks
- Boundary confusion at 8000/12000 — covered by exact boundary tests.
- CNIC masking/format off-by-one — covered by exact string test.
- LocalStorage read during SSR — load in `useEffect` in a `"use client"` page only.
- Accidental global state — `createRationDesk` creates fresh state per call.
