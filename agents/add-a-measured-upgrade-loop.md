---
title: Add a measured upgrade loop
summary: A second plan loop for dependency upgrades whose effect your tests do not show, checked and proposed as a pull request.
stage: blueprints
needs: release
changes: Edits factory/ on a new branch of your policy repository, and opens a pull request you merge.
order: 2
---
## Goal

Some upgrades pass every test and still change speed, size or output. Add the loop `measured-upgrade`: measure first, a person approves the plan and the limit, upgrade, measure again with the same commands.

## Rules

- `sindri` below means `~/.local/state/sindri/bin/sindri`; it is not on PATH by default.
- The policy repository already has the three loops. If not, run the "Start with three loops" script first.
- Change only `factory/`. Show the diff and wait for a yes before you commit or push.
- Never merge and never post a `sindri:` comment.

## Steps

1. Clone the policy repository, branch `measured-upgrade`, and confirm the tree is valid.

```sh
sindri blueprint check --dir factory
```

2. Ask which effect tests miss here: boot time, response time, memory, bundle size, generated SQL or rendered output. Read the app repository and propose commands that print each as a number. Run one in a clean clone to show it works.
3. In `factory/factory.yaml`, add this edge at the END of `blueprint.start.to`. The first plan loop listed takes the fixes that report they need a plan, so it stays after `researched-fix`.

```yaml
      - { stage: measure, when: An upgrade whose effect tests do not show., x-sindri: { loop: measured-upgrade } }
```

Add these two stages under `blueprint.stages`.

```yaml
    measure:
      worker: builder
      prompt: { file: stages/measure.md }
      outputs: A plan with measurements taken before the upgrade.
      gates:
        measure-approval:
          prompt: Approve this plan and its limits, say what to change, or stop.
          outputs: "'approved', 'revise' with what to change, or 'stop'"
      x-sindri: { kind: plan }
      to:
        - { stage: upgrade, when: Approved., x-sindri: { gate: measure-approval, answer: approved } }
        - { stage: measure, when: Revise., x-sindri: { gate: measure-approval, answer: revise } }
        - { stage: end, when: Stop., x-sindri: { gate: measure-approval, answer: stop } }
        - { stage: end, when: Nothing should change., x-sindri: { result: no-change } }
    upgrade:
      worker: builder
      prompt: { file: stages/upgrade.md }
      outputs: A pull request with the same measurements before and after.
      x-sindri: { kind: build }
      to: end
```

4. Write `factory/stages/measure.md`, with the commands from step 2 in the list.

```markdown
Change no code. Before anything is upgraded, run each measurement below three
times and record the command, the three numbers and the commit:

- <command> (what it measures)

In "How it will be checked", list those commands and the limit each may move by.
In "Risks", name what the changelog says changes in behaviour.
In "What I read", give the changelog and release notes for every version crossed.
```

`factory/stages/upgrade.md`:

```markdown
Make the approved upgrade and nothing else. Run the plan's measurement commands
again, three times each. In the pull request description, add the section
"Behaviour changes" with a table of before and after for each command, or
"none" if nothing moved. If a number moved past the plan's limit, report
"Plan is wrong: <why>" instead of opening a pull request.
```

5. Check and show.

```sh
sindri blueprint check --dir factory
sindri blueprint show --dir factory
```

Good: exit 0 and four loops. Show the diff, and after a yes push and give the pull request link. After the person merges, run `sindri blueprint check`.

## Stop and ask

- Which measurements matter and how far each may move. Never invent a limit.

## Report

The diff, the `show` output, the pull request link and how to use it: a listed person adds the label `loop:measured-upgrade` to the upgrade issue and assigns it. A "Behaviour changes" section other than "none" sends the pull request to a person, even at L3 (unit-tested, and not yet seen on a real pull request). The factory reads three revisions or wrong plans at most.
