# Tasks: Real database (Level 2)

- Plan: specs/05-database/plan.md

- [x] 1 (L2-2): Add `db/schema.sql` with families/stock/distributions/slip_counter tables | Files: `db/schema.sql` | Done when: schema exists in repo
- [x] 2 (L2-3,L2-7): Add server-only `lib/db.ts` (connect inside function) and install `@neondatabase/serverless` | Files: `lib/db.ts`, `package.json` | Done when: no top-level DB connect; build/tests still pass without DB
- [x] 3 (L2-1,L2-5): Add API route + switch storage helper to DB-backed API; update pages for async load/save | Files: `app/api/desk/route.ts`, `app/lib/desk-storage.ts`, `app/*/page.tsx` | Done when: data loads/saves via DB and two devices see same data
- [x] 4 (L2-6): Confirm `.env.local` ignored and no secrets committed | Files: `.gitignore` | Done when: `git status` shows no secret files
- [x] Last: run `npm test` and `npm run build`, set spec status Done | Done when: both are green
