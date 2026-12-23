---
title: Fix what sindri doctor reports
summary: A doctor run with no fail lines, or a short list of what only the person can fix.
stage: setup
needs: release
changes: Only the fixes the person approves, on this machine or the forge.
order: 8
---
## Goal

`doctor` is read-only and asks no model. Fix each `fail`, then each `warn` that
matters, and prove it with a second run.

## Rules

- Never print a token or key. Never paste one into the chat.
- Show the fix and wait for a yes before writing outside the working tree.
- Never silence a check by weakening it.
- One fix, then run doctor again.

## Steps

1. `~/.local/state/sindri/bin/sindri doctor --hosts`. Exit 1 means a `fail`.
   Add `--json` to read the check ids.
2. Fix by id:

| Check | Likely cause and fix |
|---|---|
| `estate.file` | The file does not load: the text names the key. |
| `estate.this` | `[this]` names no known host or controller. Run `sindri setup --only controller`. |
| `tool.git`, `tool.agent`, `tool.container` | Not on the run's PATH: link it into `~/.local/bin`. |
| `forge.<name>.token` | Missing file or wrong mode: `chmod 600`, or the person writes it again. |
| `forge.<name>.ca` | The CA path is wrong. |
| `forge.<name>.user` | The token is expired or belongs to another bot. |
| `repo.records`, `repo.policy` | Missing, or the bot cannot see it: grant access. |
| `repo.policy.readonly` | A bot can push to the policy repository: set it to Read at once. |
| `release.source` | Set `[release].source` to a clone of the sindri source, if you have one. |
| `host.<name>.ssh` | `ssh -o BatchMode=yes <alias> true` must succeed. |
| `host.<name>.binary` | Use "install-the-release" on that host. |
| `host.<name>.estate` | `sindri setup --push <host>` from the controller. |

3. For a tick warning or failure on an always-on host:
   `sindri tick status`, then `sindri tick install --dry-run`, then install after
   a yes. A laptop that sleeps should be `on_demand = true` instead.
4. Check the agent itself, which doctor does not:
   `env -i HOME=$HOME PATH=/usr/bin:/bin ~/.local/bin/pi --no-session -p "say ok" </dev/null`.
5. Run `doctor` again and compare. Then `sindri status --all`.

## Stop and ask

- A new token, a forge permission, an SSH key, `sudo`, or a scheduler entry.
- A check id not in the table: quote its text and do not guess at a fix.

## Report

A table `Check | Before | Fix | After`, the final doctor exit code, and what is
left for the person. When doctor is clean, the next script is
"send-the-first-signal".
