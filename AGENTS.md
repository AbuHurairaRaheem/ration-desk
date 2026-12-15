# AGENTS.md: rules for AI in this project

## 1. About the project
- Ration Desk is a web app for a welfare desk in Karachi that gives free monthly ration to families in need.
- Volunteers register families, add stock, and distribute ration. A supervisor checks difficult cases (review). The desk also needs monthly reports.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` = pages and UI only (forms, lists, navigation). No business rules here.
- `lib/` = business rules and pure logic only (`lib/ration-desk.ts` is the contract). No React, no `localStorage`, no database code.
- `tests/` = Vitest tests, one file per feature (`01-families.test.ts` etc.), importing from `@/lib/ration-desk`.
- `specs/` = one folder per feature with `spec.md`, `plan.md`, `tasks.md` (what/why, how, steps).

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read `CLIENT-BRIEF.md` and the feature’s `spec.md`, `plan.md`, and `tasks.md` before changing code.
- Follow the spec-driven order: spec → plan/tasks → tests (red) → code (green). Do not write feature code before its spec, plan, and tasks exist.
- Work one task at a time. After each task, run the check named in “Done when”, then stop and report.
- Do not guess missing requirements. Use the lead decisions recorded in the specs (Part 5 client meeting removed). Ask the lead if something is still unclear.
- Keep changes small and inside the requested feature. Do not add features the brief did not ask for.

## 5. Code rules
- Keep all business rules in `lib/ration-desk.ts`. Keep it pure: no React, no DOM, no `localStorage`, no database, no network.
- Use small, clear functions and simple names that match the domain (family, stock, distribute, report).
- Validate inputs and return result objects; never throw for expected bad input and never print to the screen from `lib/`.
- Keep the UI a thin layer: pages call `lib/` functions, show results/errors, and handle `localStorage` persistence.
- Do not install new packages or add new libraries without asking the lead.

## 6. Testing rules
- Every acceptance criterion in the spec gets a test named with its ID (e.g. `R8-a: ...`).
- Write tests before implementation for each feature/task; confirm new tests fail (red) before coding, then make them pass.
- Test normal cases and limits (exactly at, just below, just above). Also test that refused actions change nothing.
- Never delete, skip (`.skip`), focus (`.only`), or weaken a test to make it pass. If a test is wrong, fix the spec first and explain why.
- Run `npm test` after every task and before finishing a feature.

## 7. Git rules
- One branch per feature/change (e.g. `feature/01-families`, `change/1-...`). Never commit or push directly to `main`.
- Commit in small steps with clear messages (spec/plan/tasks, tests, then code). Keep spec/plan/tasks committed before feature code.
- Open a pull request for each branch; merge only after checks are green and self-review is done.
- Do not commit secrets or `.env.local`.

## 8. Safety and data
- Use made-up names, CNICs, and phone numbers only. Never use real personal data (repo is public).
- Never show a full CNIC on screen; always display masked CNICs (`42101-*******-1`).
- Never put secrets on GitHub. Keep `.env`/`.env.local` out of commits.
- Ask the lead before installing a package, deleting files, or running risky/destructive commands.
- If an AI-suggested command is unclear, stop and ask.

## 9. A task is done when
- The task’s “Done when” check passes.
- `npm test` passes (all tests green). No test was deleted, skipped, or weakened.
- `npm run build` passes for feature-complete work.
- The relevant `tasks.md` item is ticked `[x]`, and spec/plan/tasks/code agree with each other.
- The UI works by hand for the feature (including refresh/persistence where required) and errors are clear.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
