# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this repo is

A workshop repo ("Agent Squad Challenge"). Fika Shop (`app/`, served at http://localhost:3000) has 6 hidden bugs. A squad of AI agents must find them and prove each one with a failing `BUG:` Playwright test plus an entry in `squad/bugs.md`. Scoring: +3 for a real bug with a failing test, +1 for a bug in `bugs.md` without a test, −1 for a false positive.

## Off limits

- `app/` is black-box for every agent **and for you**. Never read, grep or glob it. Learn the app only through the browser (Playwright MCP) and test results. Avoid repo-wide searches that would match files in `app/`.
- `FACILITATOR.md` is for the workshop host and probably holds spoilers. Don't read it.
- Humans don't write tests by hand (README rule 2). The work here is improving the squad: agent prompts, tools per agent, commands, skills and MCP setup. Tests in `tests/` are written by the Test Writer agent.

## Commands

```bash
npm install && npx playwright install chromium   # one-time setup
npm start                                          # Fika Shop on :3000 (required before browser/MCP tools)
npm test                                           # all tests (Playwright starts the server if it isn't running)
npx playwright test tests/cart.spec.ts             # one file
npx playwright test -g "BUG: discount"             # tests matching a title
npm run test:headed                                # watch tests run in the browser
npm run report                                     # open the last HTML report
```

`playwright.config.ts` runs tests one at a time (`workers: 1`). Every test logs in as the same `standard_user` against one shared server, so parallel runs could change each other's cart or discount state.

## How the squad fits together

- `/squad` (`.claude/commands/squad.md`) is the Squad Lead. It makes sure the app is up (step 0), then runs planner → test-writer → executor → reviewer, and loops back to test-writer while `squad/review.md` starts with `VERDICT: CHANGES NEEDED` (max 3 rounds).
- Agents only hand work over through the `squad/*.md` files (see `squad/README.md`). `bugs.md` is the score sheet.
- When a Claude subagent's report ends with `QUESTIONS FOR ADVISOR:`, the Squad Lead sends the questions to the read-only `advisor` and runs that agent again with the answers. The Advisor never writes files.
- Each role is defined twice: `.claude/agents/*.md` (Claude Code) and `.github/agents/*.agent.md` (Copilot, with handoffs and a separate `squad-lead.agent.md`). Cursor uses the `.github/agents` prompts by hand. When you change a role's behaviour, change both copies unless the change is tool-specific.
- Tool lists in agent frontmatter limit what each role can do. Only the planner and executor have Playwright MCP tools. The reviewer has no browser or terminal, so it sends doubtful APP BUG claims back for the executor to reproduce.
- Playwright MCP is pinned to `@playwright/mcp@0.0.86` in `.mcp.json`, `.vscode/mcp.json` and `.cursor/mcp.json`. Keep all three in sync. Approve the `playwright` server when Claude Code asks.
