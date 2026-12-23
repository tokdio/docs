---
title: Start with three loops
summary: A factory/ directory with direct-fix, urgent-bug and researched-fix, checked and proposed as a pull request.
stage: blueprints
needs: release
changes: Adds factory/ on a new branch of your policy repository, and opens a pull request you merge.
order: 1
---
## Goal

Give the person's factory three named loops: a direct fix, an urgent fix and a researched fix with a plan a person approves. End with a pull request on the policy repository that they merge.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- Write only inside a clone of the policy repository. Never put `factory/` in an app repository.
- Show every file and wait for a yes before you commit or push.
- Never merge, post a `sindri:` comment, change `autonomy.toml` or print a token.

## Steps

1. Ask for the policy repository (example `alex/sindri-policy`), the app (example `you/app`) and who may ask (`inbox.toml` must list them for the app).
2. Read the release and any tree already there.

```sh
sindri --version
sindri doctor
sindri blueprint check
```

Good: `doctor` has an `ok` line for `blueprint`, and `check` says there is no tree. If a tree exists, run `sindri blueprint show`, stop and ask what to keep.

3. Clone the policy repository and branch: `git switch -c factory-loops`.
4. Write `factory/factory.yaml`, replacing `you` and `app`.

```yaml
schemaVersion: "0.2.0"
name: app-factory
repositories:
  - { owner: you, name: app }
workerDefaults:
  model: provider/model
x-sindri:
  profile: "0.1"
  default: direct-fix
blueprint:
  worker: foreman
  start:
    to:
      - { stage: build, when: A small clear fix., x-sindri: { loop: direct-fix } }
      - { stage: hotfix, when: A person marked the bug urgent., x-sindri: { loop: urgent-bug } }
      - { stage: plan, when: The cause needs research first., x-sindri: { loop: researched-fix } }
  stages:
    plan:
      worker: builder
      prompt: { file: stages/plan.md }
      outputs: A plan with evidence for the cause.
      gates:
        plan-approval: { prompt: "Approve this exact plan, say what to change, or stop.", outputs: "approved, revise or stop" }
      x-sindri: { kind: plan }
      to:
        - { stage: build, when: Approved., x-sindri: { gate: plan-approval, answer: approved } }
        - { stage: plan, when: Revise., x-sindri: { gate: plan-approval, answer: revise } }
        - { stage: end, when: Stop., x-sindri: { gate: plan-approval, answer: stop } }
        - { stage: end, when: Nothing should change., x-sindri: { result: no-change } }
    build: { worker: builder, prompt: { file: stages/build.md }, x-sindri: { kind: build }, to: end }
    hotfix: { worker: builder, prompt: { file: stages/hotfix.md }, x-sindri: { kind: build }, to: end }
```

5. Write the three prompts under `factory/`, each file holding only its text.

| File | Text |
|---|---|
| `stages/plan.md` | Reproduce the problem, or say why you could not. Give the cause with evidence, what will change and what will not, the risks, how it will be checked and what you read. Change no code. |
| `stages/build.md` | Make the smallest change that fixes the cause, with a test that fails without it. Follow the approved plan when there is one. |
| `stages/hotfix.md` | Read the code and the last change. Make the smallest fix that stops the failure, with a test, and say what is left for later. |

6. Write `factory/workers/foreman/worker.md`, then `factory/workers/builder/worker.md`.

```markdown
---
workerRole: foreman
---
Never run as a model: sindri's code chooses each next stage.
```

```markdown
---
workerRole: implement
---
Do the stage you are given, and nothing beyond it.
```

7. Check and show. The checker must pass before anything is committed.

```sh
sindri blueprint check --dir factory
sindri blueprint show --dir factory
```

Good: `check` exits 0, and `show` lists the loops `direct-fix`, `urgent-bug` and `researched-fix`. It says no author was checked, which is right here. On a failure, fix the file and path it names.

8. After a yes, commit, push the branch and give the person the pull request link. After they merge, run `sindri blueprint check` and `sindri autonomy check-push` on each host. Good: `push=false`. A bot that can push to the repository turns the tree off.

## Stop and ask

- Which repositories the tree lists, who may ask, and whether `urgent-bug` is wanted: it alerts the owner at start and at every stop.

## Report

Files written, the `show` output, the pull request link, and how to use the loops: an assigned issue takes `direct-fix`; the label `urgent` picks `urgent-bug`; `loop:researched-fix` picks the plan loop. Labels count only when a listed person adds them. A posted plan is answered `sindri: a`, `sindri: revise <what>` or `sindri: b`, typed by the person.
