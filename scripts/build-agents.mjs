// Run by `pnpm start` and `pnpm build`. See scripts/agents/build.mjs.
import {mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {AgentScriptError, build, llms, raw} from './agents/build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'agents');
const out = join(root, 'static', 'agents');
const files = {};
for (const f of readdirSync(src).filter((f) => f.endsWith('.md') && f !== 'README.md'))
  files[f.slice(0, -3)] = readFileSync(join(src, f), 'utf8');

const docs = join(root, 'docs');
const pages = readdirSync(docs, {recursive: true})
  .map(String)
  .filter((f) => f.endsWith('.mdx'))
  .sort()
  .map((f) => {
    const text = readFileSync(join(docs, f), 'utf8');
    const title = /^title: *"?(.*?)"?$/m.exec(text)?.[1] ?? f;
    const path = f.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '');
    return [title, `/sindri/${path}`, ''];
  });

try {
  const scripts = build(files, JSON.parse(readFileSync(join(root, 'reference.json'), 'utf8')));
  rmSync(out, {recursive: true, force: true});
  mkdirSync(out, {recursive: true});
  for (const s of scripts) writeFileSync(join(out, `${s.slug}.md`), raw(s));
  mkdirSync(join(root, 'src', 'data'), {recursive: true});
  writeFileSync(join(root, 'src', 'data', 'agents.json'), JSON.stringify(scripts.map((s) => ({...s, body: raw(s)})), null, 1));
  writeFileSync(join(root, 'static', 'llms.txt'), llms('https://docs.tokdio.com', pages, scripts));
  console.log(`build-agents: ${scripts.length} scripts, ${pages.length} pages in llms.txt`);
} catch (e) {
  if (!(e instanceof AgentScriptError)) throw e;
  console.error(`build-agents: ${e.message}`);
  process.exit(1);
}
