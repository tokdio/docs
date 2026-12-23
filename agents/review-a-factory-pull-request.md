---
title: Review a factory pull request
summary: A review against the issue, the tests and the plan, with a merge recommendation and a drafted comment.
stage: operate
needs: nothing
changes: Nothing. Read-only.
order: 2
---
## Goal

Tell the person whether the factory's pull request does what was asked, and draft what they should say. They merge, comment or close.

## Rules

- Never merge, approve, request changes or comment. You draft; they send.
- Do not push to the factory's branch.
- CI green is necessary and not enough. Read the diff.
- Never print a token.

## Steps

1. Ask for the forge address, repository, pull request number and token file.

```sh
FORGE=https://forge.example.com REPO=you/app N=34 TOKEN_FILE=~/.config/forge-token
api() { printf 'Authorization: token %s\n' "$(cat "$TOKEN_FILE")" | curl -fsS -H @- "$FORGE/api/v1/repos/$REPO/$1"; }
api "pulls/$N"
api "pulls/$N.diff"
api "pulls/$N/files"
api "issues/$N/comments"
```

Good: the head is a `sindri/<run id>` branch opened by a host's bot. A title starting `WIP:` means the factory is not done; say so and stop.

2. Read the issue the body links, and the approved plan if there is one. Read the record linked in the body: CI result, fix rounds, any gate named.
3. Check the status of the head commit.

```sh
api "commits/<head sha>/status"
```

Good: success. Note any check that was skipped or did not run.

4. In a fresh clone, check out the head and run the repository's own test command. Then undo the fix, keep the new test, and run it again. Good: it fails. A test that still passes proves nothing.
5. Compare and list, with `file:line`:
   - each thing the issue asked, and whether the diff does it;
   - each difference from the plan;
   - changes nobody asked for;
   - deleted, skipped or weakened tests and edited CI files;
   - for money, sign-in, permissions or data migrations: who can now do what, and what existing rows do.
6. Recommend one of: merge, change, close. For a change, draft one comment whose first line starts with `sindri:`. It starts a new attempt on the same pull request.

```text
sindri: <what to change, concrete, with the file and the expected behaviour>
```

A "request changes" review does the same. Tell the person not to edit the comment afterwards, because an edited instruction is refused.

## Stop and ask

- Behaviour the issue leaves open.
- A protected path: the factory never merges it, so only they can.

## Report

```text
PR: <link>  Head: <sha8>  CI: <result>
Recommendation: merge | change | close
Asked and done: <list>
Found: <finding, file:line, severity>
Not checked: <list>
Comment to send: <text, or none>
```

Say that an instruction counts as a human touch on this signal, which the trial numbers include.
