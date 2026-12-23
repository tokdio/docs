---
title: Make CI the only judge of a pull request
summary: A pull request that closes the gaps so a green CI run alone says a change is safe to review.
stage: before
needs: nothing
changes: Files on a new branch, one pull request, and only after a yes any forge setting.
order: 2
---
## Goal

After this, anyone (a person or an agent) can open a pull request and CI answers
pass or fail without anyone running something by hand.

## Rules

- Work on a new branch. Never commit to the base branch and never merge.
- Never weaken a check to make it pass: no skipped tests, no `continue-on-error`,
  no lowered thresholds, no retries added to hide a flaky test.
- Never print a secret, and never write one into a workflow.
- Keep the CI system the repository already uses. Do not add a second one.
- Show the full list of files and settings you intend to change and wait for a yes.

## Steps

1. If you have no readiness verdict yet, do the "check-readiness" audit first.
2. Write down the commands a developer runs to verify a change (lint, types,
   tests, build), from the manifest, Makefile, README and existing CI. Run each
   locally after asking. Good: all pass on a clean checkout of the base branch.
   If one already fails, report it; it is the first fix.
3. List the gaps, one line each:
   - a verification command CI does not run;
   - CI that runs on push only and not on pull requests;
   - a dependency install that ignores the lockfile (`npm ci`,
     `pnpm install --frozen-lockfile`, `bundle config set frozen true`,
     `cargo test --locked`, `uv sync --locked`);
   - floating tool or image versions;
   - tests that need a service CI does not start;
   - no required check on the base branch.
4. Show the plan and wait for a yes.
5. `git switch -c ci-is-the-judge`. Make the smallest change for each gap.
   For a flaky test, fix its cause; if you cannot, report it and leave it.
6. Add one command that runs the whole verification locally, reusing what the
   repository has. If the repository wants containers, put it in
   `.devcontainer/verify` (executable).
7. Push and open the pull request. Read its CI run to the end.
   Good: every job ran and passed, on the pull request event.
8. Prove the judge can say no. With a yes, push one commit to the same branch that
   breaks a test, confirm CI goes red, then revert it with a new commit (no force
   push) and confirm green again. Put both run links in the pull request body.

## Stop and ask

- A required check or branch protection is a forge setting. Name the exact check
  and let the person set it, or wait for a yes before you do it by API.
- A test that needs a paid service or a real credential in CI.
- Any change to a deploy or release workflow.

## Report

- The pull request link and the final CI result.
- A table `Gap | Fixed / left | How`.
- The red and green runs from step 8, or why step 8 was skipped.
- Settings the person still has to change, as exact steps.
- Say plainly if CI still cannot judge some part of the app.
