---
title: Raise a repository's level
summary: The evidence and preconditions checked, and a policy pull request for L2 or L3 that you merge.
stage: operate
needs: release
changes: Edits autonomy.toml on a new branch of your policy repository, and opens a pull request you merge.
order: 6
---
## Goal

Decide with evidence whether a repository may have more autonomy. L2 adds one CI re-run and resume after transient failures. L3 lets the factory merge its own pull request when CI passed on that exact commit.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- One repository and one level at a time.
- Never merge the policy change and never change branch protection or bot permissions yourself.
- L3 merges read CI and paths, not what the code does. Say this before recommending it.

## Steps

1. Ask which repository and which level. Read what it has now.

```sh
sindri autonomy status you/app
sindri usage
sindri status --all
sindri doctor --hosts
```

A warning about an unreadable repository, or a host on an older version, is fixed first.

2. Evidence: the last ten or more factory pull requests of this repository. For each, was it merged unchanged, merged after an instruction, or closed? Were any reverted or followed by a fix? Read the stopped records. If there are few, say so; do not fill the gap.
3. Preconditions for L2 and L3, on each host:

```sh
ssh host-a .local/state/sindri/bin/sindri autonomy check-push
ssh host-a .local/state/sindri/bin/sindri autonomy check-push you/app
```

Good: the first prints `push=false` (the bot cannot change the policy) and the second `push=true` (the bot can push its branches to the app).

4. More for L3, each shown by a read or confirmed by the person:

| Needed | Without it |
|---|---|
| A protection rule on the base with status checks required and at least one named check | The factory hands every pull request to a person |
| The hosts' bots are Administrators on the repository | It cannot read protection, so it never merges |
| CI has completed a run | It acts as L2 |
| CI runs on pull requests, not only on push | No pull request is ever approved |
| `protected_paths` covers CI, deploy and secret files | Those could merge |

Ask whether a merge to the base deploys something through the repository's own CI. If so, L3 ships code.

5. For money, sign-in, permission or data code, propose `escalate_paths` entries in the review policy so those files go to a person. Say that this rule is unit-tested and not yet seen on a real pull request; `protected_paths` is the stronger guard:

```json
{ "escalate_paths": ["app/models/payroll/.*", "app/policies/.*"] }
```

6. If the person agrees, edit only this repository's table in `autonomy.toml`:

```toml
[repo."you/app"]
ceiling = "L2"
start = "L2"
```

Use `L3` for both only when step 4 is all met. Show the diff, then push a branch and give the pull request link. After they merge, run `sindri autonomy status you/app` and confirm the level and its reason.

## Stop and ask

- The level itself. It is theirs to set.
- Any missing precondition that needs a repository setting.
- A repository with no protection rule, or one whose merges deploy.

## Report

```text
Repository: <name>  Now: <level>  Asked: <level>
Evidence: <n> pull requests: <merged unchanged>, <after instruction>, <closed>, <reverted>
Preconditions: <each: met, missing or unknown>
Recommendation: raise | wait, because <reason>
Pull request: <link, or none>
To undo: set ceiling and start back and merge
```
