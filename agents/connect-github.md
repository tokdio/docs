---
title: Connect a GitHub repository to your factory
summary: A GitHub App and estate entries so sindri can open draft pull requests on one GitHub repository.
stage: setup
needs: release
changes: A GitHub App you create, the estate file on each machine, a policy pull request.
order: 7
---
## Goal

Add GitHub beside the home Forgejo. A home Forgejo is still required. Say the
limits before starting:

- GitHub repositories are capped at L2: the factory never merges there.
- Seen working: signal to draft pull request, CI wait, fix round, instruction
  rounds, catch-up with a moved base.
- Unproven on GitHub: surrender, abort, resume, the protected path gate, and
  taking work from a GitHub issue.
- Not built: full review decisions beyond protected paths.
- A change under `.github/workflows` is refused before the push.
- Commits carry trailers that name the factory host.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- The person creates the App and downloads its key. Never print or paste the key.
- Show every change and wait for a yes. Start on a sandbox repository.

## Steps

1. The person creates a GitHub App with: Contents, Pull requests, Issues and
   Actions read and write; Checks, Commit statuses and Metadata read. They
   install it on the repository and save the private key to
   `~/.config/sindri/gh-app.pem`, mode 600.
2. Ask for the App's slug and client id. Neither is secret.
3. Add to `~/.config/sindri/estate.toml` on the controller (on an estate already
   set up, setup keeps the forge list and does not ask, so edit by hand):

```toml
[forge.gh]
kind = "github"
web = "https://github.com"
api = "https://api.github.com"
git = "https://github.com"
identity = "shared-bot"
owner_login = "alex"
app = "your-app-slug"

[forge.gh.credential]
client_id = "<client id>"
key = "gh-app.pem"
```

4. For each host: `sindri setup --push <host>` (it copies no credential), and
   the person copies the key file there, mode 600.
5. `sindri doctor` on each host. Good: the `forge.gh.` lines are all `ok`,
   one per permission.
6. On a sandbox repository with no open pull request:
   `sindri forge-check gh alex/sandbox`. Good: `passed, nothing left behind`.
7. In the policy repository, by pull request as the person: in `autonomy.toml`
   add `[repo."gh:you/app"]` with `ceiling = "L1"` and `start = "L1"`; in
   `inbox.toml` add `"gh:your-app-slug[bot]"` to `bots`,
   `logins = { gh = "<github login>" }` under the person, the repository in
   their `repos`, and `[repo."gh:you/app"]` with `host = "host-a"`.
8. After the merge, send a small signal with the script "send-the-first-signal",
   naming the repository as `gh:you/app`.

## Stop and ask

- App permissions, the repository, and any wider installation than one repository.

## Report

Doctor and forge-check lines, the policy pull request, and the limits above that
apply to them.
