# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11-R15): Write tests for stock (all acceptance criteria) | Files: `tests/02-stock.test.ts` | Done when: tests run and new tests fail before implementation
- [x] 2 (R11,R12,R14,R15): Implement addStock/getStock/getLowStockItems with validation and low-stock threshold | Files: `lib/ration-desk.ts` | Done when: all Feature 2 tests pass
- [x] 3 (UI): Build Stock page with add form, stock table, low-stock warning, package reference, persistence | Files: `app/stock/page.tsx` | Done when: adding stock works by hand, warning shows/hides correctly, data stays after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green

