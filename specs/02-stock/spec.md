# Spec: Stock

- Feature: 02 Stock
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk needs to know how much ration is available. Volunteers add stock when supplies arrive and see warnings before an item runs out.

## 2. User stories
- As a volunteer, I want to add stock when supplies arrive, so that the system knows what is available.
- As a volunteer, I want to see current stock and a low-stock warning, so that I can arrange more before distribution fails.

## 3. Rules
- R11: We keep 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Stock starts at 0.
- R12: Volunteers add stock when it arrives. The quantity must be a whole number above 0.
- R13: Each family gets a package based on its size:
  - Small (1 to 4 members): Flour 10, Rice 5, Sugar 2, Oil 2, Daal 2
  - Large (5 or more members): Flour 20, Rice 10, Sugar 4, Oil 4, Daal 4
- R14: Show a warning when an item is running low.
- R15: Stock can never go below 0.

## 4. Acceptance criteria
- R11-a: Given a new desk, when stock is checked, then flour, rice, sugar, oil, daal are all 0.
- R12-a: Given a new desk, when 50 is added to rice, then rice stock becomes 50 and the result is ok.
- R12-b: Given a desk with rice stock 50, when 20 is added to rice, then rice stock becomes 70.
- R12-c: Given a new desk, when 0 is added to flour, then it is refused with a clear error and flour stock remains 0.
- R12-d: Given a new desk, when -5 is added to flour, then it is refused and flour stock remains 0.
- R12-e: Given a new desk, when 2.5 is added to flour, then it is refused and flour stock remains 0.
- R12-f: Given a new desk, when stock is added for an unknown item "wheat", then it is refused and stock remains unchanged.
- R13-a: Given the package rules, then Small (1-4 members) is 10 flour, 5 rice, 2 sugar, 2 oil, 2 daal.
- R13-b: Given the package rules, then Large (5+ members) is 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal.
- R14-a: Given stock flour 0, rice 50, sugar 0, oil 0, daal 0 (all below Large-package amounts), when low stock is checked, then flour, sugar, oil, daal are listed as low (and rice is not low when >= 10? see lead decision).
- R14-b: Given stock exactly at Large-package amounts (flour 20, rice 10, sugar 4, oil 4, daal 4), when low stock is checked, then no items are low.
- R14-c: Given stock just below Large-package amount (flour 19, rice 10, sugar 4, oil 4, daal 4), when low stock is checked, then flour is listed as low.
- R15-a: Given stock flour 5, when a distribution would need 10 flour (insufficient), then distribution is refused and flour remains 5 (stock never goes below 0).

## 5. Edge cases
- Adding stock for an item name not in the 5 items is refused.
- Quantity must be a whole number (no decimals).
- Large quantity additions accumulate correctly.
- Stock stays unchanged when an add is refused.

## 6. Not included
- Removing stock manually (except distribution in Feature 3).
- Item prices or suppliers.
- Editing/deleting stock entries.

## 7. Questions and client answers
> Part 5 client meeting removed. Lead decisions recorded here.

| Question | Leadâ€™s decision (answer) |
|---|---|
| When exactly is an item â€œrunning lowâ€? Exactly at the threshold? | Low when stock < Large-package amount for that item (flour < 20, rice < 10, sugar < 4, oil < 4, daal < 4). 0 is low. Exactly at the Large-package amount is not low. Warning names every low item. |
| Quantity 0, -5, 2.5? | Refused. Quantity must be a whole number above 0. |

## 8. Change log
- v1 (2026-12-14): first version (lead decisions replace removed client meeting).

