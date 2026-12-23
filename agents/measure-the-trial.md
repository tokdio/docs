---
title: Measure the trial
summary: Time to pull request, share needing no human and merged per week, split by loop.
stage: operate
needs: release
changes: Nothing. Read-only.
order: 5
---
## Goal

Give the person numbers to decide whether to keep going, widen or stop, from the records and pull requests.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- Read only. Write scripts and data only to a scratch directory.
- Never invent or estimate a number. Say how many records each figure rests on.
- Count failures. A run that delivered nothing stays in the totals.

## Steps

1. Ask for the start date, the app repositories, the forge address, records repository and token file.
2. Get the factory's own count first.

```sh
sindri usage
```

It gives, per loop: started, merged, no change and stopped.

3. Fetch every record since the start date with its comments, `GET /api/v1/repos/<records>/issues?type=issues&state=all&labels=signal&limit=50&page=<n>`, then `.../issues/<number>/comments`. Keep those with the label `repo:<owner>/<name>`.
4. Parse events from trusted bots only, and ignore edited comments.

```python
import json, re
EVENT = re.compile(r"^\s*<!-- sindri-event (\{.*?\}) -->")
def events(comments, bots):
    for c in comments:
        m = EVENT.match(c["body"])
        if m and c["user"]["login"] in bots and c["created_at"] == c["updated_at"]:
            yield json.loads(m.group(1))
```

Each event has `event`, `at`, `invoker` and `attempt`; `loop.chosen` also has `loop`.

5. Compute, each with its count:

| Number | How |
|---|---|
| Time to pull request | `signal.opened` `at` to the pull request's `created_at`. Median and the slowest. Leave no-change runs out |
| Share needing no human | A judged row on the scoreboard whose Human cell does not start `Yes`, over judged attempts. Without a judge, count records with no `instructed` or `taken-over` label and every `invoker` starting `loop:`, and call it an upper bound |
| Merged per week | Pull requests from `sindri/` branches with `merged_at` in that week |
| No change | `run.no-change` records, and how many the owner closed as accepted |
| By loop | All of the above grouped by `loop`; records without one are "no loop" |

A no-change report counts as needing no human only when the owner closed its record as accepted.

6. Read the three slowest and every stopped record, and group the causes: task unclear, factory fault, outage, CI flaky, gate.

## Stop and ask

- What counts as enough to continue. That bar is theirs, set before they read the numbers if possible.

## Report

```text
Period: <dates>, <n> signals
Merged: <total>, per week <list>
Time to PR: median <m> min, slowest <m> min (n=<n>)
No human: <k> of <n> (<how measured>)
By loop: <loop: started, merged, no change, stopped, median>
Why the others needed a person: <cause: count>
Missing: <what could not be read>
Suggestion: <one next step and the number behind it>
```
