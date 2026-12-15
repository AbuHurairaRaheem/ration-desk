# Plan: Real database (Level 2)

- Spec: specs/05-database/spec.md

## 1. Approach
Use Neon Postgres as the real store. Keep `lib/ration-desk.ts` as pure rules (unchanged). Add `lib/db.ts` (server-only) that reads/writes DeskData to tables. Add a Next.js route handler (`/api/desk`) that loads/saves data on the server. Update the client storage helper to call the API (so two devices share the same DB). No secrets in git.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `db/schema.sql` | new | SQL to create tables (families, stock, distributions, slip_counter) |
| `lib/db.ts` | new | server-only load/save DeskData via Neon |
| `app/api/desk/route.ts` | new | GET/POST desk data (server) |
| `app/lib/desk-storage.ts` | changed | load/save via API instead of localStorage |
| `app/*/page.tsx` | changed | await async load/save |
| `.env.example` | existing | documents DATABASE_URL |

## 3. Data
Tables: `families` (cnic pk, name, phone, area, members, income, status), `stock` (item pk, quantity), `distributions` (id, cnic, date, month, slip unique, package_size, flour,rice,sugar,oil,daal), `slip_counter` (id=1, next_slip).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getSql()` | none | neon sql client | L2-3,L2-7 |
| `loadDeskData()` | none | `Promise<DeskData>` | L2-1 |
| `saveDeskData(data)` | DeskData | `Promise<void>` | L2-1 |

## 5. Screens
Same screens; they now read/write shared DB via API.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| existing R1-R26 tests still pass (no DB needed) | L2-4a | existing tests |

## 7. Risks
- DB sleeps (Neon free) -> first load slower. Mitigation: normal.
- Secret leakage -> keep in `.env.local`/Vercel env only.
