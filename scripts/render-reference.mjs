// Writes the Reference pages of docs/reference from reference.json, the file
// `sindri reference --json` prints (sindri's OpenSpec change add-docs-site,
// design D4). Run by `pnpm build` and `pnpm start`, so the pages cannot differ
// from the checked-in document, and the document is the binary's own.
//
//   node scripts/render-reference.mjs [reference.json]
import {mkdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PAGES, ReferenceError, render} from './reference/render.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(process.argv[2] ?? join(root, 'reference.json'));
const out = join(root, 'docs', 'reference');

function fail(message) {
  console.error(`render-reference: ${message}`);
  process.exit(1);
}

if (!existsSync(source)) {
  fail(
    `${source} does not exist. Produce it with \`sindri reference --json > reference.json\`, or take the reference.json asset of a release.`,
  );
}

let ref;
try {
  ref = JSON.parse(readFileSync(source, 'utf8'));
} catch (e) {
  fail(`${source} is not JSON: ${e.message}`);
}

const notes = {};
for (const page of PAGES) {
  const file = join(root, 'reference-notes', `${page}.md`);
  if (existsSync(file)) notes[page] = readFileSync(file, 'utf8');
}

let pages;
try {
  pages = render(ref, notes);
} catch (e) {
  if (e instanceof ReferenceError) fail(e.message);
  throw e;
}

mkdirSync(out, {recursive: true});
for (const [name, text] of Object.entries(pages)) {
  writeFileSync(join(out, name), text);
}
console.log(
  `render-reference: ${Object.keys(pages).length} pages from sindri ${ref.sindri.version} (${ref.sindri.commit})`,
);
