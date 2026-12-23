---
title: Explain a stopped run
summary: What happened, whose move it is and the exact options, read from the record.
stage: operate
needs: release
changes: Nothing. Read-only.
order: 3
---
## Goal

A run ended without finishing. Say what happened, who has to act and what the choices are.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- Read only. Do not resume, abort, surrender, reconcile or comment without a yes, and never post a `sindri:` comment yourself.
- Never finish the work by hand. If the factory failed, the factory gets fixed and the signal is sent again.
- Never print a token or a whole log; quote the lines that matter.

## Steps

1. Ask for the record (a link or number), the forge address and a token file. The records repository is `[home].records` in `estate.toml`.

```sh
FORGE=https://forge.example.com REPO=alex/records N=57 TOKEN_FILE=~/.config/forge-token
api() { printf 'Authorization: token %s\n' "$(cat "$TOKEN_FILE")" | curl -fsS -H @- "$FORGE/api/v1/repos/$REPO/$1"; }
api "issues/$N"
api "issues/$N/comments"
```

2. Each event comment starts with `<!-- sindri-event {json} -->`. Read them in order. Trust only events from your factory's bots. Find the last `signal.stopped`: its outcome, `class:` label, run id and host.
3. Ask the host whether the run is alive, and read its log tail.

```sh
sindri status --all
ssh host-a .local/state/sindri/bin/sindri probe <run-id>
ssh host-a tail -n 60 .local/state/sindri/runs/<run-id>/runner.log
```

4. Match the outcome:

| Outcome | Whose move |
|---|---|
| `needs-engineer` | CI stayed red. A person reads the failed jobs, then instructs the pull request or closes it |
| `escalate-owner` | A gate or a no-change report. The owner reviews, answers or closes |
| `cannot-evaluate` | Evidence is missing: host, CI or model. Often a resume or a re-send |
| `pending` | Checks still running. Wait |
| `factory-fault` | The factory failed. Fix it, then send again. A `healing` label means it is trying itself |

A class of `model-quota`, `model-transport`, `forge-outage`, `git-transport` or `internet-outage` is an outage, not a fault in the change. `permission` or `configuration` needs a setting changed.

5. Check for an open question on the pull request or issue. It lists its own keys and a recommended one.
6. List the options that fit, with the exact command or line, and what each leaves behind:

```sh
sindri signal --resume <host> <run-id>
sindri surrender <host> <run-id>
sindri abort <host> <run-id>
sindri signal --again <host> <repo-ssh-url> <base-branch> "<signal>"
```

`--resume` continues under the signal loop. `surrender` applies to a live run and keeps the work as a WIP pull request. `abort` keeps nothing. `--again` starts over. A closed record refuses a resume. A comment `sindri: resume` also works, typed by the person.

## Stop and ask

- Anything that closes a pull request, deletes a branch or starts a run.
- Any change to the policy or to a repository setting.

## Report

```text
Record: <link>
What happened: <two or three sentences, with the line that shows it>
Outcome and class: <values>
Whose move: <person, factory or wait>
Options: <command or line, and its effect>
Recommendation: <one, with the reason>
Unknown: <what you could not read>
```

Say that a person resuming or instructing the run counts it as needing a human.
