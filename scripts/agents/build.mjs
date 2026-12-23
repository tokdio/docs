// Turns agents/*.md into the script library: one raw file per script under
// static/agents/ (what a coding agent reads), src/data/agents.json (what the
// site shows), and static/llms.txt. Pure functions here; ../build-agents.mjs
// reads and writes.
export const STAGES = ['before', 'setup', 'blueprints', 'operate'];
export const NEEDS = ['nothing', 'release'];
const KEYS = ['title', 'summary', 'stage', 'needs', 'changes', 'order'];
const PRIVATE = /git\.home|nas\.home|tokdio\/|\b(maveth|vormir|titan|aakon|shuri|cosmo|mimir|prakash)\b/i;

export class AgentScriptError extends Error {}

/** Splits `---` front matter (flat `key: value` lines) from the body. */
export function parse(slug, text) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new AgentScriptError(`${slug}: no front matter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(': ');
    if (i < 0) throw new AgentScriptError(`${slug}: bad line "${line}"`);
    meta[line.slice(0, i)] = line.slice(i + 2).trim().replace(/^"(.*)"$/, '$1');
  }
  for (const k of KEYS)
    if (!meta[k]) throw new AgentScriptError(`${slug}: ${k} is missing`);
  for (const k of Object.keys(meta))
    if (!KEYS.includes(k)) throw new AgentScriptError(`${slug}: unknown key ${k}`);
  if (!STAGES.includes(meta.stage))
    throw new AgentScriptError(`${slug}: stage is one of ${STAGES.join(', ')}`);
  if (!NEEDS.includes(meta.needs))
    throw new AgentScriptError(`${slug}: needs is one of ${NEEDS.join(', ')}`);
  return {slug, ...meta, order: Number(meta.order), body: m[2].trim() + '\n'};
}

/** The sindri commands a script tells an agent to run, from code only. */
export function commandsIn(body) {
  const code = [...body.matchAll(/```(?:sh|bash)[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  code.push(...[...body.replace(/```[\s\S]*?```/g, '').matchAll(/`([^`\n]+)`/g)].map((m) => m[1]));
  return code.flatMap((c) =>
    [...c.matchAll(/(?:^|[\s/;&|(])sindri +([a-z][a-z-]*|--[a-z]+)/gm)].map((m) => m[1]),
  );
}

export function check(script, known) {
  const hit = PRIVATE.exec(script.body + script.summary);
  if (hit) throw new AgentScriptError(`${script.slug}: names a private host or address (${hit[0]})`);
  for (const c of commandsIn(script.body))
    if (!known.has(c)) throw new AgentScriptError(`${script.slug}: this release has no command "sindri ${c}"`);
}

/** The raw file: what the agent reads, headed by what it will change. */
export function raw(s) {
  return `# ${s.title}\n\n> ${s.summary}\n>\n> Changes: ${s.changes}\n\n${s.body}`;
}

export function build(files, reference) {
  const known = new Set(reference.commands.flatMap((c) => c.name.split('|')));
  const scripts = Object.entries(files).map(([slug, text]) => parse(slug, text));
  scripts.forEach((s) => check(s, known));
  scripts.sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) || a.order - b.order);
  return scripts;
}

/** llms.txt: the map of this site for a coding agent. */
export function llms(site, pages, scripts) {
  const list = (items) => items.map(([t, u, d]) => `- [${t}](${site}${u})${d ? `: ${d}` : ''}`).join('\n');
  return `# sindri\n\n> A self-hosted software factory. An issue comes in, a pull request comes out, your own CI judges it, and a person decides what merges.\n\n## Agent scripts\n\nEach is a plain Markdown brief a coding agent can follow.\n\n${list(scripts.map((s) => [s.title, `/agents/${s.slug}.md`, s.summary]))}\n\n## Documentation\n\n${list(pages)}\n`;
}
