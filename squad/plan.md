# Fika Shop test plan (round 1, written WITHOUT browser access)

> **Read this first.** The Playwright MCP browser could not start
> (`Chromium distribution 'chrome' is not found ... Run "npx playwright install chrome"`),
> so the Planner could not open http://localhost:3000. Nothing below has been seen in the app.
> - **No row is marked SUSPECT.** By the rules, SUSPECT needs a reproduction from a fresh login.
> - **The locators are guesses.** Test Writer: check them at run time (Executor: snapshot) before relying on them.
> - The scenarios come from the known test data (`standard_user`/`fika123`, `locked_user`/`fika123`, `FIKA10` = 10%) and from the validation-hunter checklist.
> - Once the browser works, the Planner should re-explore and replace this file.

## App map (expected, unverified)

| Page | Expected key elements | Suggested locator (verify) |
|---|---|---|
| Login `/` | Username, Password, Login button, error message | `getByLabel('Username')`, `getByLabel('Password')`, `getByRole('button', { name: /log ?in/i })`, `getByRole('alert')` |
| Products | Product list, "Add to cart" per product, cart badge/link | `getByRole('button', { name: /add to cart/i })`, `getByTestId('cart-badge')` or `getByRole('link', { name: /cart/i })` |
| Cart | Rows with quantity input or +/- buttons, remove, subtotal, discount code box + Apply, total, Checkout | `getByLabel(/quantity/i)`, `getByLabel(/discount/i)`, `getByRole('button', { name: /apply/i })`, `getByRole('button', { name: /checkout/i })` |
| Checkout | Name, email, address, postcode (and maybe others), Place order | `getByLabel(/name/i)`, `getByLabel(/email/i)`, `getByLabel(/address/i)`, `getByLabel(/post/i)`, `getByRole('button', { name: /place order|confirm/i })` |
| Confirmation | Thank-you message, order summary/total | `getByRole('heading', { name: /thank|confirm/i })` |

## Scenarios (ordered by risk)

| ID | Feature | Title | Steps | Expected | Why risky |
|---|---|---|---|---|---|
| S1 | discount | FIKA10 applied twice | Log in, add 1 item, enter `FIKA10`, Apply, Apply again | Discount stays at 10% of subtotal, once | Repeated action, money |
| S2 | discount | Discount math is exactly 10% | Add 2 different items; note the subtotal; apply `FIKA10` | Discount = subtotal × 0.10, rounded to cents; total = subtotal − discount | Calculation/rounding |
| S3 | discount | Discount recalculates when the cart changes | Apply `FIKA10`, then change a quantity or remove an item | Discount and total follow the new subtotal | State sync |
| S4 | discount | Unknown/empty code gives no discount | Apply `FIKA99`, then apply an empty code | Error shown, total unchanged | Validation |
| S5 | cart | Quantity 0 / negative / non-numeric | Set quantity to `0`, then `-1`, then `abc`, then `1.5` | Rejected or item removed; total never negative or NaN | Edge values |
| S6 | cart | Line totals and cart total | Add item, set qty to `3` | Line = price × 3; total = sum of lines | Calculation |
| S7 | cart | Badge matches the cart | Add items, change qty, remove, check badge each time | Badge equals the sum of quantities (or rows, whichever the app shows; confirm) | State sync |
| S8 | cart | Quantity boundary 9/10 and large value | Set qty to `9`, `10`, `999999` | Consistent limit or correct math, no overflow | Boundary |
| S9 | login | locked_user blocked | Log in as `locked_user` / `fika123` | Error, stays on login page | Auth |
| S10 | login | Wrong password / empty fields / wrong case | `standard_user`/`wrong`; empty/empty; `Standard_User`/`fika123` | Error, no login (wrong case: QUESTION) | Auth validation |
| S11 | checkout | Required fields empty or only spaces | In checkout, leave all fields empty, then all `   `, and submit | Errors shown, no confirmation | Validation |
| S12 | checkout | Invalid email | Valid data, email `a@b` then `foo` | Error, no confirmation | Validation |
| S13 | checkout | Markup is shown as plain text | Name `<b>x</b>` | Confirmation shows literal `<b>x</b>` | XSS |
| S14 | checkout | Double-click Place order | Valid data, double-click submit | Exactly one order/confirmation, cart emptied | Repeated action |
| S15 | checkout | Total on confirmation matches the cart | Apply `FIKA10`, check out | Confirmation total = discounted cart total | State sync |

## Validation findings

Not run: no browser was available. Every input below still has to be tried.

| ID | Field | Input | Expected | Actual | Status |
|---|---|---|---|---|---|
| V1 | Login › Username/Password | empty / empty | Error, no login | not observed | TODO |
| V2 | Login › Password | `fika123 ` (trailing space) | Error | not observed | TODO |
| V3 | Login | `locked_user` / `fika123` | Locked error | not observed | TODO |
| V4 | Login › Username | `Standard_User` | ? | not observed | QUESTION |
| V5 | Cart › Quantity | `0`, `-1`, `1.5`, `abc`, `999999` | Rejected, total stays valid | not observed | TODO |
| V6 | Discount code | `FIKA10` twice | Single 10% | not observed | TODO |
| V7 | Discount code | `fika10`, ` FIKA10 ` | ? | not observed | QUESTION |
| V8 | Discount code | `FIKA99`, empty | Error, no discount | not observed | TODO |
| V9 | Checkout › all required | empty, spaces only | Errors, no order | not observed | TODO |
| V10 | Checkout › Email | `a@b`, `foo`, `a b@c.se` | Error, no order | not observed | TODO |
| V11 | Checkout › Name | `<b>x</b>`, `"'; --`, 300 chars | Plain text, no break | not observed | TODO |
| V12 | Checkout › Postcode | `abc`, `1`, `1234567890123` | Error | not observed | TODO |
| V13 | Checkout › submit | double-click with valid data | One order | not observed | TODO |

## SUSPECT

None. Nothing could be reproduced without a browser.
