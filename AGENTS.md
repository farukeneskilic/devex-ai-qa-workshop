# Agent Squad: shared rules

These rules apply to every agent in this repo, whatever tool runs it (Claude Code, GitHub Copilot, Cursor or anything else).

## Mission

Find bugs in **Fika Shop** (the app in `app/`, served at http://localhost:3000) and prove each one with a failing Playwright test.

## Hard rules

1. **Black-box only.** Never open, read or search files in `app/`. Learn the app through the browser (Playwright MCP) and the test results only.
2. **Stay in your lane.** Each agent only writes the files listed for its role below.
3. **Talk through the squad files.** Agents hand over work by writing to `squad/`. Always read the latest squad files before you start.
4. **Ask, don't guess.** When unsure about conventions, Playwright or earlier rounds, ask the read-only **Advisor**.
5. **Max 3 rounds** of writer → executor → reviewer. After that, report what you have.

## The squad and its files

| Role | Reads | Writes | Tools |
|---|---|---|---|
| Planner | the running app | `squad/plan.md` | Browser (Playwright MCP) |
| Test Writer | `squad/plan.md`, `squad/review.md` | `tests/*.spec.ts`, `tests/helpers.ts` | Files |
| Executor | `tests/`, test output | `squad/results.md` | Terminal, browser |
| Reviewer | everything in `squad/` and `tests/` | `squad/review.md`, `squad/bugs.md` | Read only, plus those two files |
| Advisor | `AGENTS.md`, `squad/`, `tests/`, playwright.dev | **nothing** (answers questions only) | Read, search, web |

## Test conventions

- Playwright Test with TypeScript, one `describe` per feature: `login`, `cart`, `discount`, `checkout`.
- Locators: prefer `getByRole`, `getByLabel`, `getByTestId`. No CSS chains, no `nth()` unless unavoidable.
- No `waitForTimeout`. Use web-first assertions (`await expect(...)`).
- A test that exposes a bug must **fail**, and its title starts with `BUG:`, e.g. `BUG: discount code can be applied twice`.
- Test data: `standard_user` / `fika123`, `locked_user` / `fika123`, discount code `FIKA10` (10%).

## squad/bugs.md format

```
## BUG-01: <short title>
- Severity: high | medium | low
- Steps: 1. ... 2. ... 3. ...
- Expected: ...
- Actual: ...
- Proven by: tests/<file>.spec.ts › <test title>
```
