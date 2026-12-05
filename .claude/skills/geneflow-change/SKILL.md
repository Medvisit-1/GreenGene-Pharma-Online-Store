---
name: geneflow-change
description: How to change GeneFlow (the greengene-stock app on Cloudflare + Supabase) safely - code edits, database migrations, checks, deploy and rollback. Use before editing, deploying or changing the database of GeneFlow, or when Adham asks for a GeneFlow feature or fix.
---

# Changing GeneFlow safely

GeneFlow = repo `greengene-stock` (React/Vite + Cloudflare Worker `cloudflare/worker.ts` + Supabase). It is live and used daily, so be careful.

## Before you start
- Show a short plan if the job is more than ~3 steps.
- `git pull --rebase` first (phone and laptop sessions both push).
- **Push to `main` = live.** The GitHub Action type-checks, builds, applies pending migrations, then deploys. For risky or unclear work, use a branch and show Adham the diff; push to main only when it is ready.

## Checks
- Always: `npx tsc -b` and `npm run build` must pass (a failed build breaks the deploy).
- `npx vitest run` **only** when the change touches money, stock calculations, payments, auth/login/sessions, security checks or webhooks/signatures. Otherwise skip tests and say plainly they were skipped. Run only the touched test files while working, one full run before pushing.

## Database changes
- Add a file `supabase/migrations/<timestamp>_<name>.sql`. Pushing to main applies it once (logged in `public.applied_migrations`) after the build and before the deploy; a failed migration means no deploy.
- Do **not** apply migrations by hand through the Supabase API any more (they would run twice).
- Before pushing a migration, explain to Adham in plain words what it changes and get his OK.
- Never delete or overwrite data without asking. Prefer additive changes (new columns/tables); make old data recoverable.

## Never
- Never write to the online store's database. GeneFlow only reads the store's stock feed and receives its signed webhooks.
- Never put keys in code, git, logs or chat. Secrets live as Cloudflare worker secrets / GitHub secrets.
- Never delete files without asking.

## Rollback
- Fastest: `npx wrangler rollback` (or Cloudflare dashboard > Worker > Deployments) to the previous version. Note the current version id before deploying.
- Or revert the commit and push main (the Action redeploys). Migrations are not undone automatically: write a new migration to reverse one, with Adham's OK.

## After
Confirm the GitHub Action run succeeded and the live URL loads. Report in plain English: what changed, what was verified, what wasn't (e.g. "not tried signed in").
