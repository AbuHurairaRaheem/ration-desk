# Spec: Families

- Feature: 01 Families
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk registers families who need ration and decides if they are eligible. Volunteers use this to capture family details correctly and avoid duplicate or invalid records.

## 2. User stories
- As a volunteer, I want to register a family with their details, so that the desk has a clear record.
- As a volunteer, I want the system to decide eligible/review/not eligible, so that I know whether the family can receive ration.
- As a supervisor, I want â€œreviewâ€ cases flagged, so that I can check them before ration is given.

## 3. Rules
- R1: Every family needs the name of the head of the family.
- R2: CNIC must look like `42101-1234567-1` (5 digits, dash, 7 digits, dash, 1 digit).
- R3: Phone must be 11 digits and start with `03`, like `03001234567`.
- R4: Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members: a whole number from 1 to 20.
- R6: Monthly income of the whole family: a whole number of rupees.
- R7: The same CNIC cannot be registered twice.
- R8: We decide by income per person (income divided by members): up to Rs 8,000 per person = **eligible**; more than Rs 8,000 and up to Rs 12,000 = **review** (a supervisor must check; no ration yet); more than Rs 12,000 = **not eligible**.
- R9: Never show the full CNIC on the screen. Show it like `42101-*******-1`.
- R10: If something is wrong, save nothing and show a clear message.

## 4. Acceptance criteria
- R1-a: Given a new desk, when a family is registered with name "", CNIC "42101-1234567-1", phone "03001234567", area "Orangi", members 4, income 20000, then it is refused with a clear error and nothing is saved.
- R2-a: Given a new desk, when a family is registered with CNIC "4210112345671" (no dashes), then it is refused and nothing is saved.
- R2-b: Given a new desk, when a family is registered with CNIC "42101-1234567-1", then the CNIC format is accepted (if other fields are valid).
- R3-a: Given a new desk, when a family is registered with phone "0300123456" (10 digits), then it is refused and nothing is saved.
- R3-b: Given a new desk, when a family is registered with phone "03123456789" (11 digits, starts with 03), then the phone is accepted (if other fields are valid).
- R3-c: Given a new desk, when a family is registered with phone "04123456789" (starts with 04), then it is refused and nothing is saved.
- R4-a: Given a new desk, when a family is registered with area "Saddar", then it is refused and nothing is saved.
- R4-b: Given a new desk, when a family is registered with area "Malir" (one of the 5), then the area is accepted (if other fields are valid).
- R5-a: Given a new desk, when a family is registered with members 1, then members are accepted (if other fields are valid).
- R5-b: Given a new desk, when a family is registered with members 20, then members are accepted (if other fields are valid).
- R5-c: Given a new desk, when a family is registered with members 0, then it is refused and nothing is saved.
- R5-d: Given a new desk, when a family is registered with members 21, then it is refused and nothing is saved.
- R5-e: Given a new desk, when a family is registered with members 2.5, then it is refused and nothing is saved.
- R6-a: Given a new desk, when a family is registered with income 0, then income is accepted (if other fields are valid) and status follows R8.
- R6-b: Given a new desk, when a family is registered with income -1, then it is refused and nothing is saved.
- R6-c: Given a new desk, when a family is registered with income 1000.5, then it is refused and nothing is saved.
- R7-a: Given a family with CNIC "42101-1234567-1" is already registered, when another family is registered with the same CNIC "42101-1234567-1" (even different name), then it is refused and the original family remains unchanged.
- R8-a: Given a family of 5 with income 40000 (8000 per person), when it is registered, then its status is "eligible".
- R8-b: Given a family of 5 with income 40001 (8000.2 per person), when it is registered, then its status is "review".
- R8-c: Given a family of 5 with income 60000 (12000 per person), when it is registered, then its status is "review".
- R8-d: Given a family of 5 with income 60005 (12001 per person), when it is registered, then its status is "not_eligible".
- R8-e: Given a family of 1 with income 8000 (8000 per person), when it is registered, then its status is "eligible".
- R8-f: Given a family of 3 with income 24001 (8000.33 per person), when it is registered, then its status is "review".
- R9-a: Given CNIC "42101-1234567-1", when it is shown on screen, then it appears as "42101-*******-1" and the full CNIC is not shown.
- R10-a: Given any invalid registration input, when registration is attempted, then the result is not ok, a clear error message is returned, and no family is saved.

## 5. Edge cases
- CNIC with spaces (e.g. "42101- 1234567-1") is refused (must match exact format).
- Leading/trailing spaces in name are treated as empty name and refused.
- Duplicate CNIC is refused even if other fields differ.
- Very large income (whole number) is allowed; status is based on per-person calculation.
- `members` must be an integer (2.5 refused); `income` must be an integer rupee amount (1000.5 refused).

## 6. Not included
- Deleting or editing families.
- SMS or WhatsApp messages.
- Printing.
- Approving/rejecting review families (supervisor workflow) beyond showing status.

## 7. Questions and client answers
> Part 5 client meeting removed. Lead decisions recorded here.

| Question | Leadâ€™s decision (answer) |
|---|---|
| Exactly 8000 / 12000 / decimals like 8000.33 per person? | `income/members` may be decimal. `<= 8000` eligible; `> 8000 and <= 12000` review; `> 12000` not eligible. Exactly 8000 = eligible; exactly 12000 = review; 8000.33 = review. |
| Income 0 allowed? members/income decimals? | Income whole number >= 0 allowed. Members whole number 1â€“20. Decimals/negatives/out-of-range refused. |
| CNIC with spaces? | No. Must match exact `#####-#######-#`. |
| Area case? | Must be one of the 5 exact values. |

## 8. Change log
- v1 (2026-12-14): first version (lead decisions replace removed client meeting).

