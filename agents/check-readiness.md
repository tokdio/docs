---
title: Check a repository is ready for unattended agents
summary: A verdict table saying what would stop an agent from working on this repository unattended, with the three smallest fixes.
stage: before
needs: nothing
changes: Nothing. Read-only.
order: 1
---
## Goal

Tell the person whether an agent could take a task in this repository and have
CI alone say whether the result is good. This is useful with any agent setup.

## Rules

- Read only. Do not edit, commit, push, re-run CI or change a setting.
- Never print a secret. Report a secret's path and name, never its value.
- Do not say a thing is true from reading a config file when the forge can show it.
- If you cannot read something (no permission, no CLI), mark it `unknown`.

## Steps

1. Find the forge, base branch and CI system.
   `git remote -v` ; `git symbolic-ref --short refs/remotes/origin/HEAD` ;
   `ls .github/workflows .forgejo/workflows .gitea/workflows .gitlab-ci.yml .circleci .travis.yml Jenkinsfile 2>/dev/null`
   Good: one forge, one default branch, at least one CI file.
2. Read recent runs on the base branch. Use what the forge offers:
   GitHub `gh run list --branch <base> --limit 30`; GitLab `glab ci list --ref <base>`;
   Forgejo or Gitea `GET /api/v1/repos/<owner>/<repo>/actions/runs`.
   Good: the newest run passed. No completed run at all is a blocker.
3. Read CI on pull requests. Check the workflow triggers, then open the last
   five merged pull requests (`gh pr checks <n>` or the forge's equivalent).
   Good: every one had checks, and they finished before the merge.
4. Measure run time from those runs. Report the median and the slowest.
5. Look for flaky signs: the same commit both passed and failed, re-run
   attempts, test retries in config (`retry`, `rerun`, `flaky`), skipped tests.
6. Read branch protection on the base branch. GitHub
   `gh api repos/<owner>/<repo>/branches/<base>/protection` and `.../rulesets`;
   Forgejo `GET /api/v1/repos/<owner>/<repo>/branch_protections`;
   GitLab `glab api projects/<id>/protected_branches` and the project's
   "pipelines must succeed" setting.
   Good: at least one required check. A 404 or 403 is not "unprotected" until you
   know the token may read it.
7. Check the build works in a container: a `Dockerfile`, compose file or
   `.devcontainer`, and whether CI itself runs in an image. If a container runtime
   is running here, ask before building anything.
   Good: tests need nothing from one person's machine.
8. Find what a merge deploys. Search workflows for `deploy`, `release`,
   `publish`, `push:` on the base branch. An agent's merge would trigger these.
9. Find secrets and deploy paths: `git ls-files | grep -Ei '(\.env|secret|credential|\.pem|\.key|deploy|terraform|k8s|kamal)'`.
   Run `gitleaks detect` if installed; report counts and file names only.

## Stop and ask

- Before building a container or running the test suite on this machine.
- If the forge needs a token you do not have: ask the person to log in with its
  CLI, or to write a token to a mode 600 file themselves. Never in the chat.

## Report

A table `Check | Verdict (ready / fix first / unknown) | Evidence` with one row per
step 2 to 9, the evidence being a run id, setting or path you actually read.
Then one line: **Ready** or **Fix first**. Then the three smallest fixes, smallest
first, each naming the file or setting and who must change it. Offer the script
"make-ci-the-judge" for the fixes. Change nothing.
