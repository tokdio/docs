# sindri-docs

The documentation site for sindri, a self-hosted software
factory: a message comes in, a pull request comes out. Built with Docusaurus 3
(open source, MIT) and its classic theme, with a local search plugin. Design:
the OpenSpec change `add-docs-site` in the sindri repository.

**Preview only.** Nothing here is published. The address (`docs.tokdio.com`),
the host is the owner's to decide; the content is copyright tokdio.com.

## Run it

```sh
pnpm install
pnpm start        # live preview at http://localhost:3000
pnpm build        # production build; broken links fail it
pnpm serve        # serve the build (search works only in a build)
pnpm typecheck
```

Node 20 or newer; pnpm from mise.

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

## Not built yet (add-docs-site tasks)

See `docs/roadmap.mdx`, section "This site". In short: the generated reference
(D4, a Rust change in sindri), the status badge read by the build (D5), CI and
previews, the scheduled quickstart test (D6), versions and `llms.txt` (D7).

## Licence

sindri itself is PolyForm Shield 1.0.0 (see its LICENSE). The content of this site is copyright tokdio.com, all rights reserved (owner, 2026-12-20). No open content licence is granted.
