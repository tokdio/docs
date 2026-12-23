---
title: Create the factory's bot users on Forgejo
summary: One bot per host with its token and SSH key, write on the app and proven unable to push to the policy repository.
stage: setup
needs: release
changes: Users, repositories and permissions on your Forgejo, and an SSH key on each host, after a yes.
order: 4
---
## Goal

Each factory host acts as its own Forgejo user, so every push shows which host
made it, and no bot can raise its own limits. This is for Forgejo; GitHub is
added later with "connect-github".

## Rules

- Never print a token, and never ask for one in the chat. The person creates each
  token and writes it to a mode 600 file.
- Show every user, repository and grant in one list and wait for a yes.
- Bots are never site administrators, and never repository administrators
  unless the person chooses level L3 (it needs that to read branch protection).

## Steps

1. Ask the Forgejo address, the owner login, the app repositories and host names.
   Use a lowercase name per bot, such as `sindri-host-a`.
2. Make sure four repositories exist: records, scoreboard, conversations and
   policy (suggested: `<owner>/sindri-records`, `sindri-scoreboard`,
   `sindri-conversations`, `sindri-policy`). The policy one holds the limits.
3. The person creates each bot user (Site administration, User accounts), signs
   in as it and creates a token with `write:repository`, `write:issue`,
   `read:user`, `write:user` and `read:notification`. They save it:
   `mkdir -p -m 700 ~/.config/sindri/setup-secrets && (umask 077; cat > ~/.config/sindri/setup-secrets/<bot>.token)`
   then paste into their own terminal and press Ctrl-D.
4. On each host: `ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_sindri_home`
   (`home` is the name you will give this forge in setup). Never overwrite a key.
   The person adds the `.pub` line to the bot's SSH keys.
5. Grant each bot:

| Repository | Access |
|---|---|
| each app | Write |
| records, scoreboard, conversations | Write |
| policy | **Read** |

   Every bot needs at least Read on every repository the policy names.
6. Check each token without showing it:

```sh
printf 'Authorization: token %s\n' "$(cat ~/.config/sindri/setup-secrets/<bot>.token)" |
  curl -fsS -H @- <forgejo>/api/v1/repos/<owner>/sindri-policy
```

   Good: `"push": false` and `"pull": true` under `permissions`.
7. Prove the push is refused, from the host, with the bot's key, in a clone of
   the policy repository:
   `GIT_SSH_COMMAND='ssh -i ~/.ssh/id_sindri_home -o IdentitiesOnly=yes -o BatchMode=yes' git push --dry-run origin HEAD:refs/heads/probe`
   Good: it is rejected for lack of write access. If it says it would push, fix the
   grant now: a bot that can write there drops every repository to L0.
8. Also check the owner's own account is in no team that gives the bots write.

## Stop and ask

- Before creating any user or granting any access.
- A custom certificate authority: ask for the path of its PEM file.

## Report

A table `Bot | Host | Token file | Key | App | Policy push refused (yes/no, output)`.
Next script: "write-setup-answers".
