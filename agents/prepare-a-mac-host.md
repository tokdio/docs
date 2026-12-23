---
title: Prepare a Mac to run the factory
summary: A Mac with git, a container VM and a headless agent that answer from the bare environment a factory run uses.
stage: setup
needs: release
changes: Installs tools, creates a colima VM and directories under the home folder, after a yes.
order: 1
---
## Goal

This Mac can run agent turns with no one at the keyboard and reach them over SSH.

## Rules

- Show the full list of installs and writes and wait for a yes before the first.
- Never print a token or key, and never ask for one in the chat.
- Do not edit dotfiles the person manages with a dotfile tool.
- Recommend a separate macOS user for the factory; its runs act as that user.

## Steps

1. `sw_vers && uname -m && id -un`. Good: macOS 13 or later, arm64 or x86_64.
   On Linux, stop and use "prepare-a-linux-host".
2. The run uses this fixed PATH and no other:
   `~/.local/bin:~/.docker/bin:/usr/bin:/bin:/usr/sbin:/sbin`.
   `git`, `docker` and `pi` must be found on it; link them into `~/.local/bin`.
3. Install `colima` and the `docker` CLI (for example with `brew`) if missing.
4. Give the factory its own VM, sharing only its work directory:

```sh
mkdir -p ~/.local/state/sindri/work
colima start --cpu 4 --memory 8 --mount "$HOME/.local/state/sindri/work:w" sindri
docker context ls
```

   Good: a context `colima-sindri`. Everything in this context is removed before
   each run, so keep nothing else there. Ask the person for CPU and memory.
5. Install the Pi agent at `~/.local/bin/pi` with the claude-code-pi provider,
   following their own current documentation. The person logs in themselves.
6. Check the agent from a bare environment, inside any repository:

```sh
env -i HOME=$HOME PATH=/usr/bin:/bin ~/.local/bin/pi --no-session -p "say ok" </dev/null
```

   Good: it answers `ok` and exits. A hang or "not found" means the run would fail.
7. Run the app's own CI commands in a container in `colima-sindri`. Good: they pass.
8. `mkdir -p ~/.config/sindri && chmod 700 ~/.config/sindri`.
9. For a host reached from another machine: turn on Remote Login, and check
   `ssh -o BatchMode=yes <alias> true` from that machine. Good: exit 0, no prompt.
10. For an always-on host, check `pmset -g` shows it does not sleep on power, and
    that colima starts again after a reboot.

## Stop and ask

- The VM's size, and the factory's macOS user.
- Any `sudo` command; give it to the person to run.
- Login, MFA and consent screens.

## Report

A table `Item | Good / missing | Evidence` for tools, VM, agent answer, SSH and
sleep. Then what the person still has to do. Next script: "install-the-release".
