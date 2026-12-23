---
title: Prepare a Linux host to run the factory
summary: A Linux x86_64 host with a containment tool, a confined container daemon and a headless agent.
stage: setup
needs: release
changes: Installs packages, sets up a container daemon and directories under the home folder, after a yes.
order: 2
---
## Goal

A Linux host where an agent turn runs contained. Tell the person first: Linux is
the least proven host. The binary is released, with one real run on Linux so far, on our test repository. Treat your setup as a trial
and use a Mac for work you depend on.

## Rules

- Show the full list of installs and writes and wait for a yes before the first.
- Never print a token or key, and never ask for one in the chat.
- A host that fails the containment check takes no work.
- Give the factory its own user account.

## Steps

1. `uname -sm && cat /etc/os-release && id -un`. Good: `Linux x86_64`. Stop on any
   other architecture: there is no binary for it.
2. Install `git` and `bubblewrap` with the distribution's package manager.
   Good: `/usr/bin/bwrap` exists and `bwrap --ro-bind / / true` exits 0.
   If it is refused, the kernel or AppArmor blocks user namespaces: stop and
   give the person the message. Without bwrap, turns run uncontained.
3. Set up a container daemon the factory alone uses, with a context named
   `sindri`. Everything in it is removed before each run.
4. Confine the daemon. A rootless daemon runs as the factory user and can mount
   any file that user sees, which goes around containment. Run it as a system
   unit that sees only `~/.local/state/sindri/work`, and point the context at
   its socket. Show the person the unit before installing it.
5. Install the Pi agent at `~/.local/bin/pi` with the claude-code-pi provider,
   following their own documentation. The person logs in themselves.
6. The run's PATH is `~/.local/bin:~/.docker/bin:/usr/bin:/bin:/usr/sbin:/sbin`.
   `git`, `docker` and `pi` must be on it. Then, inside any repository:

```sh
env -i HOME=$HOME PATH=/usr/bin:/bin ~/.local/bin/pi --no-session -p "say ok" </dev/null
```

   Good: it answers `ok` and exits.
7. `mkdir -p ~/.cache ~/.local/state/sindri/work ~/.config/sindri && chmod 700 ~/.config/sindri`.
   Directories missing before a turn do not keep what the turn writes.
8. With bash, put any `SINDRI_` variable at the top of `~/.bashrc`, above the line
   that stops non-interactive shells.
9. After "install-the-release", check containment:
   `~/.local/state/sindri/bin/sindri reach --docker busybox:latest`.
   Good: it names `bwrap` and ends `reached: 0`. Exit 3 means something leaks:
   report the lines and take no work.

## Stop and ask

- Every `sudo` command, the daemon unit, and the factory user.
- Login and consent screens.

## Report

A table `Item | Good / missing | Evidence`, the `contain:` line and the `reached:`
line quoted, and a plain verdict: **may take a trial run** or **not yet**.
