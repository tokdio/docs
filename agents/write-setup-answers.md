---
title: Write the answers file and run setup
summary: An answers.toml with no secrets in it, a reviewed plan, and a configured estate.
stage: setup
needs: release
changes: The estate file, credential files, host scheduler entries and a policy pull request, after a yes to the plan.
order: 5
---
## Goal

Interview the person, write `answers.toml`, then run `sindri setup --from` with it.

## Rules

- A secret is written as the **path** of a file that holds it, never as a value.
- Show the plan setup prints and wait for a yes before `apply = true`.
- Keep `answers.toml` out of any repository.
- Never print the contents of a token file.

## Steps

1. Use `S=~/.local/state/sindri/bin/sindri`. Read `$S reference --json` if a key
   is in doubt.
2. Ask: is this machine the controller only or a host; owner login; forge web
   address; CA file; the four repositories; host names and SSH aliases; bot
   logins; which repository holds your sindri releases; who may ask for work.
3. Write `~/.config/sindri/setup-secrets/answers.toml`, mode 600. Relative secret
   paths are read from this folder:

```toml
this = "controller"
owner = "alex"
forges = "home"
hosts = "host-a"
apply = false

[forge.home]
web = "https://forge.example.com"
token = "person.token"
identity = "bot-per-host"

[home]
records = "alex/sindri-records"
policy = "alex/sindri-policy"
scoreboard = "alex/sindri-scoreboard"
conversations = "alex/sindri-conversations"

[release]
repo = "alex/sindri"

[host.host-a]
ssh = "host-a"

[bot.host-a.home]
login = "sindri-host-a"
token = "sindri-host-a.token"

[people]
allowed = "alex"
repos = "you/app"
```

   For a private CA add `ca_file = "<pem path>"` under `[forge.home]`. Add
   `token = "person.token"` under `[people]` so setup can open the policy pull request.
   The person writes `person.token` themselves, in their own terminal:
   `mkdir -p -m 700 ~/.config/sindri/setup-secrets && (umask 077; cat > ~/.config/sindri/setup-secrets/person.token)`, paste, Ctrl-D.
4. Run `$S setup --from ~/.config/sindri/setup-secrets/answers.toml`.
   With `apply = false` it stops with "nothing was written" after the plan.
   Good: every check line is `ok`. A refused check ends the command: fix that
   one answer and run again.
5. Show the plan. After a yes, set `apply = true` and run it again.
6. It ends with `doctor` and a list of what is left. Then `$S status --all`.
   Good: each host shows its version and `idle`.
7. Delete the bot token copies in `setup-secrets` once the hosts hold them, after a yes.

## Stop and ask

- The release repository: if the person has none, say setup needs one and ask
  them to use what early access told them. Do not invent one.
- `repos = "*"`: confirm they mean every repository.

## Report

The plan, the doctor lines that are not `ok`, what setup says is left, and the
policy pull request link for the person to merge. Say that nobody outside the
sindri team has run this setup yet, so report anything odd to them.
Next script: "set-levels-and-people".
