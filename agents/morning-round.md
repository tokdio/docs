---
title: Do the morning round
summary: What merged, what waits for you and what stopped, across every host, in one page.
stage: operate
needs: release
changes: Nothing. Read-only.
order: 4
---
## Goal

In a few minutes the person knows what happened overnight and what to do first.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- Read only. Do not run `sindri reconcile`, `resume` or `review`: they write, and `review` can merge.
- Report every time in the person's zone.
- Never print a token.

## Steps

1. Ask once for the forge address, records repository, app repositories, token file and the person's login. Keep them for next time only if they agree.
2. Read the hosts.

```sh
sindri status --all
sindri doctor --hosts
sindri maintenance status
```

Good: every host shows the same version and `running`, `held` or `idle`. An `unknown` host, a `fail` line in doctor or an open maintenance window goes at the top.

3. Read the records that are still open, and those closed since yesterday.

```sh
FORGE=https://forge.example.com RECORDS=alex/records TOKEN_FILE=~/.config/forge-token
api() { printf 'Authorization: token %s\n' "$(cat "$TOKEN_FILE")" | curl -fsS -H @- "$FORGE/api/v1/repos/$1"; }
SINCE=$(date -u -v-1d +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '1 day ago' +%Y-%m-%dT%H:%M:%SZ)
api "$RECORDS/issues?type=issues&state=open&labels=signal&limit=50"
api "$RECORDS/issues?type=issues&state=closed&labels=signal&limit=50&since=$SINCE"
```

Page with `&page=2` until a page is short.

4. For each app, read its pull requests from `sindri/` branches.

```sh
api "you/app/pulls?state=open&limit=50"
api "you/app/pulls?state=closed&sort=recentupdate&limit=50"
```

Merged means `merged` is true and `merged_at` is after `SINCE`.

5. Sort:
   - **Waiting for you:** open pull requests without `WIP:` that request their review or are labelled `escalate-owner`; open questions; posted plans waiting for approval (the comment holds a `q-` id).
   - **Stopped:** records labelled `factory-fault`, `needs-engineer` or `cannot-evaluate`.
   - **Working:** records labelled `running` or `healing`. Do not call a long run stuck; the factory sets no time cap.
   - **Merged:** since yesterday.
6. Order "waiting for you" by cost of waiting: an `urgent` issue first, then plans (nothing builds until answered), then pull requests, oldest first. A roadmap with a `roadmap-stop` comment counts as waiting.

## Stop and ask

- Whether to open a review or explain a stop now. Offer the two scripts that do it.

## Report

```text
Morning <date>
Hosts: <name version state>, or "all fine"
Do first: <one item and why>
Waiting for you: <link, one line, how long>
Stopped: <record link, outcome, one line>
Working: <record link, since>
Merged since yesterday: <count and links>
Could not read: <list>
```
