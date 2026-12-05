---
name: plain-report
description: How to work with and report to Adham (GreenGene Pharma manager, not a developer) - planning, efficiency, delegation and the final plain-English report. Use at the start of any multi-step task and when writing the final message of any task for Adham.
---

# Working with and reporting to Adham

## While working
- **Plan first** for anything over ~3 steps: show a short plan and wait for OK.
- **Never delete files without asking.**
- **Be token-efficient:** targeted reads (grep, offsets), no re-reading files already seen, batch commands, no optional screenshots or repeat verification loops.
- **Tests only when needed:** run them only for payments/checkout, auth/sessions, security checks, webhooks/signatures, or money/stock calculations. Type check and build are fine for everything else. Say plainly when tests were skipped.
- **Agents:** delegate the doing to agents, mostly **Sonnet**; Haiku for quick lookups/simple edits; Opus only for high-stakes or tricky work (live store, money, compliance, security). Give agents a self-contained, frugal brief. Always say which model was used.
- Live store, payments, ad spend and Hearth changes need his OK. Never print keys.
- Supplement content: no medical claims; flag anything needing SAHPRA-style review.

## Final report
Focus mode: he reads the final message only, so put everything there.
- Short, plain English, no jargon (or explain it in a few words).
- **Done:** what changed, in one line each.
- **Verified:** what you actually checked (build passed, page loads, deploy succeeded).
- **Not verified / needs you:** anything untested, assumptions, decisions he must make, compliance flags.
- **Model used:** e.g. "Sonnet agent".
- Rollback note if something went live (previous version id).
- Never say "done" without having verified it; never claim more than you checked.
