# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16-R21): Write tests for distribution (all acceptance criteria) | Files: `tests/03-distribution.test.ts` | Done when: tests run and new tests fail before implementation
- [x] 2 (R16-R21): Implement `distribute` (validation/order, month-once, package, stock deduction, slip) | Files: `lib/ration-desk.ts` | Done when: all Feature 3 tests pass
- [x] 3 (UI): Build Distribution page with CNIC/date form, slip display, refusal messages, stock summary | Files: `app/distribution/page.tsx` | Done when: full ration works by hand (register -> add stock -> distribute -> slip), refusals are clear, refresh keeps data
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

