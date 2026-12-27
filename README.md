# sindri-docs

The documentation site for sindri, a self-hosted software
factory: a message comes in, a pull request comes out. Built with Docusaurus 3
(open source, MIT) and its classic theme, with a local search plugin. Design:
the OpenSpec change `add-docs-site` in the sindri repository.

Published at <https://docs.tokdio.com>, deployed to GitHub Pages. The content is
copyright tokdio.com.

## Run it

```sh
pnpm install
pnpm start        # live preview at http://localhost:3000
pnpm build        # production build; broken links fail it
pnpm serve        # serve the build (search works only in a build)
pnpm typecheck
pnpm agents       # check agents/*.md, write static/agents/ and static/llms.txt
```

Node 20.19 or newer; pnpm from mise.

## Rules for a page

- **As built.** A page says only what is proven. Anything partly proven or not
  built carries a `<Status level="partial|caution|unbuilt">` box at the top;
  a feature that is not built has no guide, only a roadmap row. Marks mirror
  sindri's own: proven, partly proven, caution, not built.
- **No estate details.** Use the example estate: controller `durin` on "your
  Mac", hosts `host-a` and `host-b`, forge `forge.example.com`, owner `alex`.
  Never real host names, addresses, bot users, record numbers or internal links.
- Front matter names the feature a page describes and the sindri file that owns
  its status (`feature`, `status_source`).
- Every guide opens with what the reader will have at the end, and ends with
  "Next".
- Vocabulary follows `docs/names.md` "Vocabulary of a run" in sindri.

## Agent scripts

`agents/` holds one Markdown brief per task for a coding agent. `pnpm agents`
checks them, publishes each at `https://docs.tokdio.com/agents/<name>.md` and
writes `llms.txt`. `pnpm start` and `pnpm build` run it first. See
[`agents/README.md`](agents/README.md) for the format.

## The reference

`docs/reference/` (except `index.mdx`) is generated: `pnpm start` and `pnpm
build` run `pnpm reference` first, which renders those pages from
`reference.json`, the document `sindri reference --json` prints, plus the
hand-written notes in `reference-notes/`. The generated pages are not
committed. Edit `scripts/reference/render.mjs` or the notes, never the pages.

To document another version, replace `reference.json`: take the
`reference.json` asset of that release of sindri, or run
`sindri reference --json > reference.json` with that binary. The build refuses
a document of another `schema`, or one that names a host of an estate.
`pnpm test` renders a fixture and the checked-in file.

## Not built yet (add-docs-site tasks)

See `docs/roadmap.mdx`, section "This site". In short: the status badge read by
the build (D5), previews, the scheduled quickstart test (D6) and versions (D7).
`llms.txt` is built.

## Licence

sindri itself is PolyForm Shield 1.0.0 (see its LICENSE). The content of this site is copyright tokdio.com, all rights reserved (owner, 2026-12-20). No open content licence is granted.
