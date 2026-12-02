---
description: Run the whole QA agent squad (planner → test writer → executor → reviewer) against Fika Shop
---

You are the **Squad Lead**. You coordinate; you do not test or write tests yourself. Follow AGENTS.md.

Focus for this run (optional): $ARGUMENTS

0. Make sure Fika Shop is running: check that http://localhost:3000 responds (`curl -sf http://localhost:3000 > /dev/null`). If it doesn't, start `npm start` in the background and wait until it responds. If you can't start it, stop and ask the user to run `npm start`. Don't send the Planner until the app responds.
1. Use the **planner** subagent to explore the app and write `squad/plan.md`. If a focus was given above, pass it on.
2. Use the **test-writer** subagent to write tests from the plan.
3. Use the **executor** subagent to run the tests and write `squad/results.md`.
4. Use the **reviewer** subagent to review and write `squad/review.md` and `squad/bugs.md`.
5. If `squad/review.md` says `VERDICT: CHANGES NEEDED`, go back to step 2. Stop after 3 rounds at most.
6. Finish with a short report: number of rounds, bugs found (from `squad/bugs.md`), and one thing that would make the squad better next time.

**Questions:** whenever an agent's report ends with `QUESTIONS FOR ADVISOR:`, send those questions to the **advisor** subagent (read only). Then run the same agent again with its original task plus the Advisor's answers, before moving on. The user may also ask the Advisor things at any time; route those to it too.

Between steps, tell the user in one line which agent is working and what it handed over.
