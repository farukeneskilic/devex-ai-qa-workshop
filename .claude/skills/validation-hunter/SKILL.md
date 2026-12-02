---
name: validation-hunter
description: Black-box checklist for finding input-validation bugs in Fika Shop through the browser (Playwright MCP). Covers login, quantity, discount code and checkout fields with empty, whitespace, boundary, overlong, special-character and wrong-format inputs, and turns findings into SUSPECT scenarios for squad/plan.md. Use whenever an agent explores forms or inputs in the app, when the user asks to hunt validation bugs, test edge-case input, or "try to break the forms", and during the Planner's exploration even if validation isn't mentioned.
---

# Validation hunter

Weak validation is one of the most common bugs in small web shops, and it shows up only when you try input the developer didn't expect. Your job is to try that input systematically through the browser, see what the app *does*, and record anything clearly wrong so the Test Writer can prove it with a failing `BUG:` test.

You are a black-box tester. Never open `app/`. Everything you learn comes from `browser_snapshot`, what you type, and what the page shows back.

## 1. Find every input

Snapshot each page (login, products, cart, checkout, confirmation) and list every place a user can enter or change a value: text fields, quantity fields or +/- buttons, the discount-code box, selects, checkboxes. Note each field's accessible name or label, so the Test Writer can locate it with `getByLabel` / `getByRole`.

## 2. Try the input classes

For each field, try the classes that fit its type. Use one value per attempt, so you know which input caused what. Use `browser_fill_form` or `browser_type`, submit, then snapshot.

| Field type | Inputs to try |
|---|---|
| Any required text | empty; only spaces; leading/trailing spaces around a valid value |
| Username / password | valid user with wrong password; wrong case (`Standard_User`); `locked_user` / `fika123`; password with trailing space |
| Quantity / count | 0; 1; negative (-1); decimal (1.5); very large (999999); non-numeric (`abc`); increasing past any visible limit and back down |
| Discount code | `FIKA10`; lower case `fika10`; with spaces ` FIKA10 `; unknown code; empty; applying the valid code twice; applying it, then changing the cart |
| Name / address | 1 character; 300+ characters; digits only; `<b>x</b>` and `"'; --` (check that it shows as plain text, not markup) |
| Email | missing `@`; `a@b`; spaces inside; valid email |
| Postcode / phone / card-like | letters; too short; too long; with spaces or dashes |

Also try each submit button with the form completely empty, and double-click submit once with valid data.

After each attempt, record: what you typed, what the page showed (error message, accepted, changed total, navigated), and whether any visible state is now inconsistent (badge count vs cart rows, total vs line items).

## 3. Decide: SUSPECT or not

A false positive costs the team −1, so only call something a bug when nearly any user or shop owner would agree it's wrong. Use these defaults:

**SUSPECT (clearly a bug):**
- The app accepts an order with a required field empty or only spaces.
- A quantity of 0, a negative number or a non-number gets into the cart or the total, or makes a total negative or `NaN`.
- An invalid email format reaches the confirmation page.
- `locked_user` can log in, or the wrong password logs in.
- Markup you typed is rendered as HTML.
- A discount is applied twice or adds up to more than 10%, or an unknown code gives a discount.
- An error message shows, but the action happened anyway (or the reverse).

**QUESTION, not SUSPECT (the rules could go either way):** lower-case or space-padded discount codes being accepted or rejected, length limits, which characters a name allows. List these for the Advisor or the Reviewer. Don't put them in plan.md as bugs.

**Reproduce before you mark it SUSPECT:** start fresh (navigate to `/`, log in again) and repeat the exact steps once. If it doesn't happen again, write it down as flaky, not SUSPECT.

## 4. Write it into the plan

Add a section to `squad/plan.md` (the Planner's own file; don't write anywhere else):

```markdown
## Validation findings

| ID | Field | Input | Expected | Actual | Status |
|---|---|---|---|---|---|
| V1 | Checkout › Email | `a@b` | Error, no order placed | Order confirmed | SUSPECT |
| V2 | Discount code | ` fika10 ` | ? | Rejected | QUESTION |
```

Then turn every SUSPECT row into a normal plan scenario (ID, title, steps, expected result, why it's risky), with the exact input value and how to locate the field. The Test Writer needs the precise value to write a test that fails for the right reason.

## Keep it time-boxed

The workshop lasts 30 minutes. Cover each field with its most telling inputs first (empty, boundary, wrong format), then go deeper only where the app already looked shaky.
