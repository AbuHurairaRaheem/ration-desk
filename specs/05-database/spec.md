# Spec: Real database (Level 2)

- Feature: 05 Database (optional level)
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Store families, stock, distributions, and slip number in a real Postgres database (Neon) so data is shared across devices/browsers and survives refresh/clearing browser data.

## 2. User stories
- As a volunteer, I want the desk data saved in a real database, so that another laptop sees the same families and stock.
- As a lead, I want the existing rules and tests to keep working, so that the database change does not break features 1–4.

## 3. Rules
- L2-1: Families, stock, rations (distributions) and the last/next slip number are saved in database tables (not one big text field).
- L2-2: The SQL that makes the tables is in the repo (`db/schema.sql`).
- L2-3: All business rules stay in `lib/ration-desk.ts`. Database code lives in its own server-only file (`lib/db.ts`) and runs only on the server.
- L2-4: All existing tests and the hidden tests still pass. The rules need no database to test.
- L2-5: Open the live link on two devices: both show the same data.
- L2-6: `DATABASE_URL` is kept in `.env.local` locally and in Vercel Environment Variables; never on GitHub. No secrets committed.
- L2-7: Connect to the database only inside functions (never at top level) so build/tests work without a database.

## 4. Acceptance criteria
- L2-1a: Given a registered family, when saved, then it exists as a row in the families table (not inside a blob).
- L2-1b: Given stock added, when saved, then stock rows/values update in the stock table.
- L2-1c: Given a distribution, when saved, then a distribution row and the slip counter are stored.
- L2-4a: Given no `DATABASE_URL` during tests, when `npm test` runs, then all existing tests pass.
- L2-6a: Given the repo, then `.env.local` is not tracked and no secret values are committed.

## 5. Edge cases
- Database sleeps (Neon free) — first request may be slower; normal.
- Missing `DATABASE_URL` throws a clear error only when DB function is called.

## 6. Not included
- Login/roles (Level 3).
- Any change to R1–R26 business rules.

## 7. Questions and client answers
> Part 5 removed. Lead decisions apply.

| Question | Lead’s decision |
|---|---|
| Where is the schema? | `db/schema.sql` in the repo, run in Neon SQL Editor. |
| Where is DB code? | `lib/db.ts`, server-only, connect inside functions. |

## 8. Change log
- v1 (2026-12-15): first version (Level 2, PDF Part 10).
