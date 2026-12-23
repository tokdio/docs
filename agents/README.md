# Agent scripts

One file per script. `pnpm agents` checks them and publishes each at
`https://docs.tokdio.com/agents/<file name>.md`; the build stops on a script
that names a `sindri` command the release does not have, or a private host.

Front matter, flat `key: value` lines, all required, no other key:

| Key | Holds |
|---|---|
| `title` | A verb and an object: "Check a repository is ready" |
| `summary` | One sentence: what the person has at the end |
| `stage` | `before`, `setup`, `blueprints` or `operate` |
| `needs` | `nothing` (works with no sindri installed) or `release` (needs the binary) |
| `changes` | What it writes, or "Nothing. Read-only." |
| `order` | A number, for the order inside its stage |

The body is addressed to the coding agent, in this order: `## Goal`,
`## Rules`, `## Steps` (numbered, with exact commands and what a good answer
looks like), `## Stop and ask` (decisions only the person may make),
`## Report` (the exact shape of the final answer).
