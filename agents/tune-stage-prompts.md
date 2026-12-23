---
title: Tune the stage prompts for one repository
summary: Stage prompts rewritten from the repository's real conventions, proposed as a pull request.
stage: blueprints
needs: release
changes: Edits factory/stages/ on a new branch of your policy repository, and opens a pull request you merge.
order: 4
---
## Goal

Make each stage prompt say what a good change looks like in this repository, using only conventions you can show in its files.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- Read the app repository; write only `factory/stages/*.md` in the policy repository.
- Every line you add cites a file, a commit or a pull request review in your report. No line from general habit.
- The factory's own rules win over a prompt. Do not write a line that relaxes tests, CI or protected paths.
- Keep each prompt under 40 lines. Show the diff and wait for a yes before pushing.

## Steps

1. Read the current loops and prompts.

```sh
sindri blueprint show
sindri usage
```

2. In a fresh clone of the app, read `README`, `AGENTS.md` or `CLAUDE.md`, the CI workflow, the lint and test configuration, two recent merged pull requests and their review comments.
3. Read what went wrong. For the last few records of this repository that ended `needs-engineer`, or whose pull request got a change request, note the cause in one line each.
4. List the conventions that the agent could miss, each with its source. Good entries are concrete:

```markdown
- Run `bin/verify` before finishing; CI runs the same script. (.forgejo/workflows/ci.yml)
- Tests for a service live in `spec/services/` beside its name. (spec/services/)
- A change to a form also changes its request spec. (review on the last form change)
```

Weak entries to drop: "write clean code", "add tests", anything the CI already enforces with a clear message.

5. Write each prompt as: what this stage delivers, then the repository's conventions, then what to say when unsure. The plan stage adds where to look first. The build stage adds the commands to run. The hotfix stage adds what to leave for later.

```markdown
Make the smallest change that fixes the cause, with a test that fails without it.

In this repository:
- <convention> (<source file>)
- Before finishing, run `<command>`.

If the fix needs a design choice the issue does not make, report "Needs a plan: <why>".
```

`Needs a plan:` works only from the `direct-fix` and `urgent-bug` loops, and only when the tree has a plan loop.

6. Check and show.

```sh
sindri blueprint check --dir factory
```

7. After a yes, push the branch and give the pull request link. A run keeps the prompts of the commit it started on, so the change applies to new signals only.

## Stop and ask

- A convention the files and the reviews disagree about.
- Any line that would widen what the agent may change.

## Report

The diff, one source for each added line, the failures you read, what you left out and why, and the pull request link. Suggest they compare `sindri usage` in two weeks.
