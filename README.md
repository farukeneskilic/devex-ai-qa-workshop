# 🏆 Agent Squad Challenge

**DevEx in Test Automation with AI: workshop #1**

Build a squad of AI agents that work together and use tools to find the hidden bugs in **Fika Shop**, a small web shop. The squad with the most proven bugs wins. 📊 Intro slides: [`slides/index.html`](slides/index.html)

```
 Planner ──► Test Writer ──► Executor ──► Reviewer
 (browser)    (files)        (terminal)    (read only)
                 ▲                            │
                 └────── changes needed ──────┘
             all talking through squad/*.md

        🧠 Advisor (read only): any agent, or you, can ask it questions
```

## ⚡ Setup (5 min, do it before the timer starts)

```bash
git clone https://github.com/farukeneskilic/devex-ai-qa-workshop.git
cd devex-ai-qa-workshop
git checkout -b team-<your-team-name>
npm install
npx playwright install chromium
npm test            # the starter test should pass
npm start           # Fika Shop on http://localhost:3000
```

Then open the repo in your tool:

| Tool | Agents | MCP config | How to start the squad |
|---|---|---|---|
| **Claude Code** | `.claude/agents/` | `.mcp.json` | Run `/squad` (optionally `/squad focus on checkout`) |
| **GitHub Copilot (VS Code)** | `.github/agents/` | `.vscode/mcp.json` | Pick **Squad Lead** in the agent dropdown, or start with **Planner** and click the handoff buttons |
| **Cursor / other** | Use the prompts in `.github/agents/` | `.cursor/mcp.json` | Run the four roles one after another and paste each role's prompt |

Shared rules for every agent are in [`AGENTS.md`](AGENTS.md).

**Ask the Advisor.** The Advisor is read-only: it never writes files, it answers questions. Agents ask it when they're unsure about conventions, Playwright or earlier rounds. You can ask it too: in Claude Code say *"ask the advisor which scenarios are still uncovered"*, in Copilot pick **Advisor** in the dropdown.

## 🎯 The challenge (30 min)

Fika Shop has **6 hidden bugs**. Your squad finds them, and proves each one with a failing test.

**Your squad, your design.** The starter agents work, but they're generic. Win by improving them: sharper prompts, better tools per agent, a new specialist agent (a validation hunter? a math checker?), a skill, a different loop. That's the real point of the workshop.

### Rules
1. **Black-box.** Agents must not read `app/`. Humans neither 😉
2. **Agents write the tests.** You can only change agent configs, prompts, skills and MCP setup. No hand-written tests.
3. **Proof or it didn't happen.** A bug counts only if it's in `squad/bugs.md` and a `BUG:` test fails because of it.
4. Push your branch before time's up.

### Scoring
| | Points |
|---|---|
| Real bug with a failing test | **+3** |
| Real bug in `bugs.md` without a test | +1 |
| False positive (not a bug) | −1 |
| Best squad improvement (voted by everyone) | +2 |
| Best "my agent went rogue" story | eternal glory |

## 🗣️ Debrief questions
- What did you change in your squad when it went wrong?
- Which agent was the weakest link, and why?
- Did the Reviewer catch anything the others missed?
- What would you steal from another team's setup?

## 📁 Repo map
```
app/                  Fika Shop (off limits for agents)
tests/                Playwright tests (smoke.spec.ts is the starter)
squad/                The agents' shared blackboard
AGENTS.md             Shared rules, roles and conventions
.claude/agents/       Claude Code subagents  + .claude/commands/squad.md
.github/agents/       Copilot custom agents with handoffs
.mcp.json, .vscode/mcp.json, .cursor/mcp.json   Playwright MCP config
slides/index.html     Intro slides: what is MCP + the squad
```
