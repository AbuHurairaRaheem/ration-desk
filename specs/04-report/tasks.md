# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22-R26): Write tests for monthly report and CSV | Files: `tests/04-report.test.ts` | Done when: tests run and new tests fail before implementation
- [x] 2 (R22-R25): Implement `getMonthlyReport` aggregation | Files: `lib/ration-desk.ts` | Done when: R22-R25 tests pass
- [x] 3 (R26): Implement CSV formatter and Report page with month picker, tables, not-served list, download | Files: `lib/report-csv.ts`, `app/report/page.tsx` | Done when: R26 test passes and CSV downloads/opens correctly by hand
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

