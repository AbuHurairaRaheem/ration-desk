# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1-R10): Write tests for Feature 1 families (all acceptance criteria) | Files: `tests/01-families.test.ts` | Done when: tests run and the new tests fail with "Not built yet"
- [x] 2 (R9): Implement `maskCnic` | Files: `lib/ration-desk.ts` | Done when: R9-a passes
- [x] 3 (R1-R6,R10): Implement registration validation (name, CNIC format, phone, area, members, income) returning clear errors and saving nothing on failure | Files: `lib/ration-desk.ts` | Done when: R1-R6 and R10 tests pass
- [x] 4 (R7,R8): Implement duplicate-CNIC check and status calculation; store family; implement `getFamily`/`getData`/desk state | Files: `lib/ration-desk.ts` | Done when: R7-R8 tests pass and all Feature 1 tests are green
- [x] 5 (R9,R10 UI): Build Families page with form, status/error, masked family list, nav, and localStorage persistence | Files: `app/families/page.tsx`, `app/lib/desk-storage.ts`, `app/components/Nav.tsx`, `app/layout.tsx`, `app/globals.css`, `app/page.tsx` | Done when: registering works by hand, invalid input shows clear error, CNIC is masked, data stays after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

