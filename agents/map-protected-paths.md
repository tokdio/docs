---
title: Map the paths only a person may merge
summary: A tested review-policy.json listing the files an agent's pull request must never be merged on without a person.
stage: before
needs: nothing
changes: One file, review-policy.json, written where the person says.
order: 3
---
## Goal

Propose two lists of regular expressions from this repository's real file tree:
`protected_paths` and `escalate_paths`. A pull request that touches a match goes
to a person, whatever CI says. `escalate_paths` is unit-tested and not yet
seen on a real pull request: tell the person, and put what must never merge
alone in `protected_paths`. The file also works as a CODEOWNERS starting point.

## Rules

- Each pattern must match the whole repository-relative path: it is wrapped as
  `^(?:pattern)$`. A bare directory name matches nothing; write `dir/.*`.
- Use only syntax that both Python `re` and Rust `regex` accept: no lookahead,
  no backreference.
- One pattern that does not compile makes the whole policy unreadable.
- `protected_paths` must not be empty.
- Read paths and, if needed, file contents. Never print a secret.

## Steps

1. `git ls-files > /tmp/files.txt` (or your scratch directory). Good: one path per line.
2. Find candidates in the tree:
   - CI and review: `.github/`, `.forgejo/`, `.gitea/`, `.gitlab-ci.yml`, `CODEOWNERS`;
   - build and deploy: `Dockerfile*`, compose files, `deploy*`, terraform, k8s, Kamal;
   - secrets: `.env*`, credentials, keys, secret config;
   - money, identity and data: billing, payroll, auth, permissions, migrations.
   Read the code to find the last group; names alone miss it.
3. Sort each candidate. `protected_paths`: files that change how code is checked,
   shipped or trusted. `escalate_paths`: business code where a green test is not
   enough (money, access control, legal rules).
4. Write `review-policy.json`:

```json
{
  "protected_paths": ["\\.github/.*", "(.*/)?Dockerfile[^/]*", "(.*/)?CODEOWNERS"],
  "escalate_paths": ["app/billing/.*"]
}
```

5. Test every pattern against the file list:

```sh
python3 -I - review-policy.json /tmp/files.txt <<'PY'
import json, re, sys
policy = json.load(open(sys.argv[1]))
files = open(sys.argv[2]).read().split('\n')
for key in ('protected_paths', 'escalate_paths'):
    for p in policy.get(key, []):
        hits = [f for f in files if f and re.fullmatch(p, f)]
        print(key, repr(p), len(hits), hits[:5])
PY
```

   Good: every pattern compiles and its hits are what you meant. A pattern with
   zero hits is a mistake unless it guards a file that may be added later.
6. Search the list for sensitive files that no pattern caught, and fix.
7. If one policy covers several repositories, run step 5 against each tree.

## Stop and ask

- Every entry of `escalate_paths`: the person knows what is risky in their product.
- Any pattern matching more than a fifth of the files.
- Where to save the file. Do not overwrite an existing policy; show a diff.

## Report

- The JSON.
- A table `Pattern | List | Files hit | Why`.
- Sensitive areas you left out and why.
- A note that sindri also sends a pull request to a person when it touches a
  `migrations/` or `db/migrate/` folder without a human commit.
