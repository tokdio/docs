---
title: Set how far the factory may go and who may ask
summary: A pull request on the policy repository with autonomy.toml, inbox.toml and the review policy, starting low.
stage: setup
needs: release
changes: A branch and a pull request on the policy repository, opened as the person.
order: 6
---
## Goal

Three files that bound the factory, merged by the person.

## Rules

- Start at L1 on one repository. Raise a level later, one repository at a time.
- Open the pull request with the person's own account, never a bot's. Never merge it.
- A key the installed binary does not know refuses the whole file, and every
  repository drops to L0. Check keys against `sindri reference --json`.
- Never put a secret in these files.

## Steps

1. Run `~/.local/state/sindri/bin/sindri --version` and read `... reference --json`.
2. Clone the policy repository. If setup already opened a pull request, add to it.
3. Explain the levels, then ask per repository:
   L0 opens a pull request and reports, with no fix rounds and no merge; L1 also runs CI fix rounds; L2 also waits
   out outages and re-runs flaky CI once; L3 also merges its own green pull
   request. A protected path goes to a person at every level. The factory never
   deploys.
4. `autonomy.toml`:

```toml
[factory]
ceiling = "F0"

[report]
timezone = "Europe/London"

[default]
ceiling = "L0"

[repo."you/app"]
ceiling = "L1"
start = "L1"
```

5. `inbox.toml`:

```toml
bots = ["sindri-host-a"]

[user.alex]
repos = ["you/app"]
```

   Add `[repo."you/app"]` with `base = "develop"` only if the base is not the
   default branch.
6. The review policy, at the path the estate file names under
   `[home.review_policy]` (default `review-policy.json` on `main`): use the
   "map-protected-paths" script. `protected_paths` must not be empty.
7. Check the syntax: `python3 -I -c 'import tomllib,json,sys; tomllib.load(open("autonomy.toml","rb")); tomllib.load(open("inbox.toml","rb")); json.load(open("review-policy.json"))'`.
8. Branch, commit, push, open the pull request. After the person merges it, run
   `~/.local/state/sindri/bin/sindri autonomy status you/app`.
   Good: the level you asked for, with no `WARNING:` line.
9. Confirm on each host: `~/.local/state/sindri/bin/sindri autonomy check-push`.
   Good: the bot cannot push to the policy repository.

## Stop and ask

- Every level above L1. L3 needs branch protection with a required check, a
  completed CI run and bots that may read the protection.
- Every login in `inbox.toml`: whoever is listed can start work on the hosts.

## Report

The pull request link, a table `Repository | Ceiling | Start | Who may ask`, and
the status output. Next script: "fix-what-doctor-finds".
