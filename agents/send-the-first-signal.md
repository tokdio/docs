---
title: Send the first task and read the result
summary: One small task run end to end, with a pull request, its CI result and the record that says how it ended.
stage: setup
needs: release
changes: A branch, a pull request and a record issue on your forge. Nothing is merged at L1.
order: 9
---
## Goal

Prove the factory end to end on one tiny change.

## Rules

- Use a low-risk repository at L1. Never start at L3.
- Never merge the pull request, and never finish a failed run by hand.
- If a run fails, fix the factory or host and send the same task again.

## Steps

1. Check first: `~/.local/state/sindri/bin/sindri doctor` has no `fail`,
   `... autonomy status you/app` shows L1, and `... status --all` shows the
   host `idle`.
2. Pick one small, checkable task with the person, for example a missing test or
   a wrong message. Write what CI or command proves it.
3. Show the exact command and wait for a yes:

```sh
~/.local/state/sindri/bin/sindri signal host-a \
  ssh://git@forge.example.com/you/app.git main "<task, and how to check it>"
```

   Use `local` as the host on the machine you sit at.
4. Keep it running and follow the output. It opens a record issue, runs the agent,
   opens a pull request and waits for CI. There is no time cap.
5. While it runs: `~/.local/state/sindri/bin/sindri status --all`. The log is on the
   host under `~/.local/state/sindri/runs/<id>/`.
6. Read the ending in the record:

| Ending | Meaning |
|---|---|
| `done` | Delivered and merged. |
| `escalate-owner` | A person decides; at L1 a green pull request ends here. |
| `needs-engineer` | CI or review found something to fix. |
| `cannot-evaluate` | Evidence was missing. It is never a pass. |
| `pending` | Still waiting. |

7. Read the pull request's diff and its checks yourself. Good: only the asked
   change, CI green on its head commit.
8. To stop a run: `sindri surrender <host> <run-id>` keeps its work in a draft;
   `sindri abort <host> <run-id>` keeps nothing. Ask before either.

## Stop and ask

- The task, the repository and the host.
- Merging. That is the person's.

## Report

The task, record link, pull request link, CI result on its head, the ending with
its reason, minutes taken, and each time a person had to step in. If it failed,
quote the reason and the last lines of the log, with secrets removed.
