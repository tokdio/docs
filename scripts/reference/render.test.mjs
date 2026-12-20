// Tests of the Reference renderer, on a fixture and on the checked-in
// reference.json. Run with `pnpm test`.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {PAGES, ReferenceError, code, esc, levelOf, render} from './render.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = () => JSON.parse(readFileSync(join(here, 'fixture.json'), 'utf8'));

test('every page of the section is rendered, with front matter that names it', () => {
  const pages = render(fixture());
  assert.deepEqual(Object.keys(pages).sort(), PAGES.map((p) => `${p}.mdx`).sort());
  for (const page of PAGES) {
    const text = pages[`${page}.mdx`];
    assert.match(text, new RegExp(`^---\\nid: ${page}\\n`));
    assert.match(text, /custom_edit_url: null/, `${page} would show an edit link`);
    assert.match(text, /sindri 9\.9\.9/, `${page} does not say which version it is from`);
    assert.match(text, /abcdef123456/);
  }
});

test('a command row shows its usage, meaning and options, and MDX stays valid', () => {
  const text = render(fixture())['commands.mdx'];
  // The pipe of the usage is escaped so the table keeps its columns.
  assert.ok(text.includes('`sindri status [--json] <host>... \\| --all`'), text);
  // Outside a code span `<`, `&` and `{` would break MDX.
  assert.ok(text.includes('shows &lt;state&gt; &amp; &#123;version&#125;'), text);
  assert.ok(text.includes('`--json` print the answer as JSON'));
  assert.ok(text.includes('| `sindri inbox` | one pass on this host |  |'));
});

test('a key row has its type, whether it is required, its default and its meaning', () => {
  const text = render(fixture())['estate-toml.mdx'];
  assert.ok(text.includes('| `kind` | string | yes |  | forgejo or github |'), text);
  assert.ok(text.includes('| `ca` | string | no | `none` | a certificate authority file |'));
  assert.ok(text.includes('The keys of this table are names you choose.'));
  assert.ok(text.includes('## `[forge.<name>]`'));
});

test('policy files get a heading each, and the top level is not a table name', () => {
  const text = render(fixture())['policy-files.mdx'];
  assert.ok(text.includes('## `autonomy.toml`'));
  assert.ok(text.includes('### Top level'));
});

test('variables are grouped by how they are set', () => {
  const text = render(fixture())['environment.mdx'];
  assert.ok(text.includes('## Settings of a run'));
  assert.ok(text.includes('| `SINDRI_OWNER` | `[owner].name` | Overrides the owner. |'));
  assert.ok(text.includes("## Passed between sindri's own processes"));
});

test('the record page shows the header marker as code and every event', () => {
  const text = render(fixture())['record-events.mdx'];
  assert.ok(text.includes('`<!-- sindri-event {json} -->`'));
  assert.ok(text.includes('| `run.started` | A run started on a host. |'));
  assert.ok(text.includes('| `repo` | when set |'));
});

test('forge support takes its badge from the status mark and shows no adapter for gitlab', () => {
  const text = render(fixture())['forge-support.mdx'];
  assert.ok(text.includes('<Badge level="proven"/> Forgejo behind the port'));
  assert.ok(text.includes('<Badge level="partial"/> GitHub partly seen'));
  assert.ok(text.includes('<Badge level="unbuilt"/> GitLab unbuilt'));
  assert.ok(text.includes("import {Badge} from '@site/src/components/Status';"));
  assert.ok(text.includes('a title prefix, `WIP: `'));
  assert.ok(text.includes('a draft state'));
  assert.ok(text.includes('in the clone, then pushed'));
  assert.ok(text.includes('no adapter'));
});

test('forge support does not link to itself', () => {
  const pages = render(fixture());
  assert.ok(!pages['forge-support.mdx'].includes('(forge-support.mdx)'));
  assert.ok(pages['commands.mdx'].includes('(forge-support.mdx)'));
});

test('the four marks map to the four levels and nothing else does', () => {
  assert.equal(levelOf('\u2705'), 'proven');
  assert.equal(levelOf('\u{1F7E1}'), 'partial');
  assert.equal(levelOf('\u26A0\uFE0F'), 'caution');
  assert.equal(levelOf('\u274C'), 'unbuilt');
  assert.throws(() => levelOf('ok'), ReferenceError);
});

test('hand-written notes are added at the end of their page and marked as such', () => {
  const pages = render(fixture(), {commands: 'A note.\n'});
  assert.match(pages['commands.mdx'], /## Notes\n\n\*Written by hand; not generated\.\*\n\nA note\.\n$/);
  assert.ok(!pages['environment.mdx'].includes('## Notes'));
});

test('a document of another schema is refused', () => {
  const ref = fixture();
  ref.schema = 2;
  assert.throws(() => render(ref), /schema 2/);
});

test('a document without a part is refused, and says which', () => {
  const ref = fixture();
  delete ref.forges;
  assert.throws(() => render(ref), /no forges/);
});

test('a document that names a host of an estate is refused', () => {
  for (const name of ['git.home', 'maveth', 'vormir', 'titan', 'aakon', 'nas.home']) {
    const ref = fixture();
    ref.commands[0].about = `runs on ${name}`;
    assert.throws(() => render(ref), /belongs to an estate/, name);
  }
});

test('escaping keeps code spans and the pipes inside them', () => {
  assert.equal(esc('a `b|c` <d>'), 'a `b\\|c` &lt;d&gt;');
  assert.equal(code('a|b'), '`a\\|b`');
});

test('the checked-in reference.json renders, and holds the parts the pages need', () => {
  const ref = JSON.parse(readFileSync(join(here, '..', '..', 'reference.json'), 'utf8'));
  const pages = render(ref);
  assert.equal(Object.keys(pages).length, PAGES.length);
  assert.ok(ref.commands.length > 10, 'few commands');
  assert.ok(ref.record.events.length > 10, 'few events');
  assert.ok(ref.forges.kinds.length === 3, 'a forge kind is missing');
  for (const e of ref.record.events) assert.ok(e.about, `${e.name} has no description`);
  for (const e of ref.environment) assert.ok(e.about, `${e.name} has no description`);
});
