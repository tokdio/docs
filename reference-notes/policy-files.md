These live in your **policy repository**, which the factory's bots may only read.

Loops live beside these files, in `factory/`; see
[Blueprints](../blueprints/index.mdx). A missing or unparsable `inbox.toml` means nobody may ask. Turning the judge on or off can take up to fifteen minutes to be noticed.

### The review policy (JSON)

| Key | Meaning |
|---|---|
| `protected_paths` | Regular expressions for paths a person must always merge |
| `escalate_paths` | Optional; a match always goes to you. 🟡 |
| `evidence_paths` | Optional; recorded-result fixtures that need a human commit. 🟡 |
