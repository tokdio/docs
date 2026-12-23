---
title: Fix production errors from your tracker
summary: An automation and an inbox.toml source so your error tracker's issues are fixed and a person merges.
stage: blueprints
needs: release
changes: Edits factory/ and inbox.toml on a new branch of your policy repository, and opens a pull request you merge.
order: 3
---
## Goal

The error tracker files an issue, the factory fixes it with the `direct-fix` loop, and a person merges. A source starts runs by itself, up to a daily limit.

The automatic start is tested against fakes and not yet seen on a factory host. Tell the person before you write anything.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- A person always merges these, whatever the repository's level. Do not try to change that.
- The tracker's bot is its own forge account. Never use a person's or a host's bot account.
- Change only the policy repository, on a branch. Show the diff and wait for a yes before pushing.
- The tracker's token stays in the tracker's own settings. Never print it.

## Steps

1. Ask: the app (`you/app`), the tracker, the forge login of its bot (example `errors-bot`), which host bot should take its issues (example `sindri-host-a`), and the daily limit (1 to 20).
2. Check what the tracker files. Read one issue it has made. Good: the body has a `type:` line and `frame:` lines, so the factory can compare it with earlier issues. Without them it picks frames by pattern.
3. Check the access: the bot can open issues on the app and nothing else.
4. Every host must run the current release before the key `bot` is added; an older binary refuses the whole file.

```sh
sindri status --all
```

5. In a clone of the policy repository, add to `inbox.toml`. `sindri-host-a` must already be in the `bots` list.

```toml
[source.errors-bot]
repos = ["you/app"]
bot = "sindri-host-a"
daily = 3
cap = "L1"
```

6. Write `factory/automations/production-errors/automation.md`. The `author` is the source's login. `provider` and `event` are for readers: the factory matches on the author and the filter.

```markdown
---
displayName: Production errors
stage: build
triggers:
  - provider: glitchtip
    event: issue_created
    filter:
      repos: [you/app]
x-sindri: { loop: direct-fix, author: errors-bot }
---
Fix the cause of the error the issue reports. Check earlier issues and open pull
requests first, and reproduce the error before changing code.
```

7. Check against the `inbox.toml` beside the tree.

```sh
sindri blueprint check --dir factory
sindri blueprint show --dir factory
```

Good: exit 0, and `show` lists the automation. An error naming `[source.<login>]` means the author and the source differ.

8. Ask the person to create the labels `by-design`, `wontfix` and `duplicate` on the app. A listed person adding one, with a comment, is remembered for later errors.
9. After a yes, push and give the pull request link. After they merge it:

```sh
sindri doctor
sindri blueprint check
```

Good: `doctor` lists the source.

10. Ask the person to have the tracker file one test issue with no assignee. Good: within a few passes it is assigned to the host's bot and gets a record. An issue that was ever assigned is left alone.

## Stop and ask

- The daily limit and the cap (`L1` or `L2`).
- Whether production error text may reach the model. It goes to the model in the issue.

## Report

The diff, the check output, the pull request link, what the test issue did (or that it was not tried), and how to switch off: remove the source from `inbox.toml`.
