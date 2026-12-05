@AGENTS.md

# GreenGene Pharma online store: rules for Claude sessions (laptop and phone)

## What this is
- The live customer store and admin panel for GreenGene Pharma (food supplements, South Africa):
  https://www.greengenepharma.co.za, admin panel at `/admin`.
- Next.js 16 + Prisma/Postgres, hosted on Railway. Real customers and real payments
  (Yoco, Bob Pay, Paystack) and shipping (Bob Go).
- This Next.js version has breaking changes: read `node_modules/next/dist/docs/` before writing code (see AGENTS.md).
- The store also sends signed order webhooks to GeneFlow (`src/lib/geneflow-webhook.ts`) and serves a
  read-only stock feed (`/api/stock-feed`). Both are used by Adham's stock app, so keep their formats stable.

## `main` is the live store
- Once auto-deploy is switched on (GitHub secret `RAILWAY_TOKEN`, see `.github/workflows/deploy.yml`),
  every push to `main` goes straight to the live store. Treat `main` as live at all times.

## How to make a change
1. Always work on a new branch (for example `claude/<short-topic>`). Never commit or push to `main` directly,
   never force-push, never merge without Adham's OK.
2. Push the branch and wait for the **CI** check (`.github/workflows/ci.yml`: install, type check, tests, build) to pass.
3. Explain the change to Adham in plain words (what customers or the admin will see, what could go wrong).
   For anything visual, include screenshots (headless browser only).
4. Merge to `main` only after Adham gives an explicit OK for that change.

## Extra care: money, payments and stock
- Changes touching payments, checkout, auth/login/sessions, webhooks/signatures, prices, discounts,
  order totals or stock need tests (`npm test`, add a test in `tests/` when logic changes) and a careful review.
- For visual, copy and general tweaks, tests can be skipped (type check and build still must pass); say so plainly.

## Never
- Never change payment keys, payment settings or Railway variables. Ask Adham.
- Never write to the store database directly (no SQL writes, no Prisma scripts against production).
- Product, price, stock and order **data** is edited by Adham in `/admin`, not through code changes.
- Never put keys, passwords, tokens or personal email addresses in code, commits, comments or chat.
  Secrets live only in Railway variables / GitHub secrets.
- Never send emails to customers.

## Content rules
- Products are food supplements, not medicines. No medical claims: never say a product treats, cures or
  prevents a condition, or is an alternative to a medicine; avoid "100% safe", "guaranteed", "fast results".
- Flag any health wording that needs SAHPRA-style compliance review before it goes live.

## Rollback
- Fastest: `git revert <bad commit>` on a branch, then (with Adham's OK) merge/push to `main` so it redeploys.
- Or: in the Railway dashboard, redeploy the previous successful deployment.
- Tell Adham what was rolled back and why.

## Skills
- Shared Claude skills are in `.claude/skills/` (see its README). They are not part of the build.
