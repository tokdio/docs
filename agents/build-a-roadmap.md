---
title: Turn a feature list into a roadmap
summary: Small OpenSpec changes merged into your repository and a drafted roadmap issue you assign to start the factory.
stage: blueprints
needs: release
changes: Adds openspec/changes/ on a branch of your app and opens a pull request; drafts an issue you create and assign.
order: 5
---
## Goal

Take an agreed list of features and produce one OpenSpec change per reviewable pull request, merged into the base branch, then a `roadmap:` issue the factory works through in order.

## Rules

- The list is the person's. Do not add, drop or reorder a feature without saying so and asking.
- Never merge the specification pull request and never assign the issue: assigning starts the factory.
- Do not invent numbers, limits or behaviour the person did not give. Put them as open questions and ask.

## Steps

1. Read the repository: `openspec/` if present, the tests, the CI workflow.

```sh
openspec --version
openspec list
```

If OpenSpec is not there, ask before adding it.

2. Cut the list into changes. Each is one pull request a person can review, leaves CI green on its own and depends only on earlier ones. Name each in kebab-case, for example `add-export-flag`.
3. For each, write `openspec/changes/<change>/proposal.md` (why and what), `specs/<capability>/spec.md` (requirements with a scenario each) and `tasks.md`:

```markdown
## 1. Export flag

- [ ] 1.1 Add `--json` to the export command
- [ ] 1.2 Test the JSON output against the text output
- [ ] 1.3 (owner) Try it on real data
```

Mark `(owner)` only on work a person must do. The factory stops at any other unticked task in an earlier change.

4. Validate every change.

```sh
openspec validate <change> --strict
```

Good: each is valid. Fix what it names.

5. Show the list and the files. After a yes, push a branch and open a pull request. Wait for the person to merge it: the factory reads the changes from the base branch.
6. Draft the issue. Do not create it until the person says yes.

```markdown
Title: roadmap: <name>

- add-export-flag
- add-import-flag
- remove-legacy-export
```

Lines other than `- <change>` are prose and never reach a run.

7. Once the person has created it, unassigned, check it from a host (example `host-a`, issue `you/app#12`):

```sh
ssh host-a .local/state/sindri/bin/sindri roadmap-check 'you/app#12'
```

Good: exit 0, the list in your order, and the next act. It writes nothing. Exit 3 names what to fix.

8. Tell the person to assign the issue to exactly two users: a host's bot and themselves. Both must be allowed for the repository in `inbox.toml`.

## Stop and ask

- Where a feature is too unclear to give a scenario.
- Whether the repository's level lets the factory merge. Below L3 each pull request waits for their merge before the next starts.

## Report

The changes in order with one line each, the pull request link, the drafted issue, the `roadmap-check` output, and the warning: editing the issue's title or list pauses the roadmap, and a stop is resumed by them commenting `sindri: resume`.
