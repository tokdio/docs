---
title: Install the sindri release you were given
summary: The verified sindri binary at its fixed path on this machine.
stage: setup
needs: release
changes: Writes ~/.local/state/sindri/bin/sindri, keeping any previous binary beside it.
order: 3
---
## Goal

The person has a release from early access: one `.tar.gz` for their system and
`SHA256SUMS.txt`. Install it only if both checksums match.

## Rules

- A checksum mismatch ends the job. Do not install, do not "try anyway".
- Extract into a new empty directory. Run nothing else from the download.
- Show what you will write and wait for a yes.
- Do not fetch a binary from anywhere else.

## Steps

1. `uname -sm`. Pick the archive:
   macOS (arm64 or x86_64) `sindri-<version>-universal-apple-darwin.tar.gz`;
   Linux x86_64 `sindri-<version>-x86_64-unknown-linux-musl.tar.gz`.
   Any other system has no binary: stop.
2. Ask where the files are. Check the archive:
   macOS `shasum -a 256 <archive>`; Linux `sha256sum <archive>`.
   Good: the value equals the archive's line in `SHA256SUMS.txt`.
3. Extract:

```sh
d=$(mktemp -d) && tar -xzf <archive> -C "$d" && ls -l "$d"
```

   Good: exactly one file, `sindri`.
4. Check the binary. `shasum -a 256 "$d/sindri"` (or `sha256sum`).
   Good on macOS: the line in `SHA256SUMS.txt` named `sindri`.
   Good on Linux: the line named `sindri-x86_64-unknown-linux-musl`.
5. After a yes:

```sh
mkdir -p ~/.local/state/sindri/bin
b=~/.local/state/sindri/bin/sindri
[ -f "$b" ] && cp -f "$b" "$b.$(shasum -a 256 "$b" | cut -c1-8)"
cp -f "$d/sindri" "$b" && chmod 755 "$b"
```

   On Linux use `sha256sum` in place of `shasum -a 256`.
6. `~/.local/state/sindri/bin/sindri --version`. Good: the version in the file name.
   If macOS blocks it as downloaded from the internet, tell the person and let
   them allow it. Do not remove the quarantine mark without a yes.
7. Repeat on every factory host, over SSH where needed. A path must be exactly
   this one: remote launches and the scheduler look only there.

## Stop and ask

- The archive or `SHA256SUMS.txt` is missing.
- A different sindri is already installed and is newer.

## Report

Per machine: version line, the two checksums you compared, the path, and the
name of any kept previous binary. Tell the person that hosts update themselves
from the release repository named in setup, and that rollback is copying the kept
file back. Next script: "create-forge-bots".
