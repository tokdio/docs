import {useMemo, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import scripts from '@site/src/data/agents.json';
import {copyLabel, useCopy} from '@site/src/lib/useCopy';
import styles from './styles.module.css';

type Script = {slug: string; title: string; summary: string; stage: string; needs: string; changes: string; body: string};
const ALL = scripts as Script[];
const STAGES: [string, string][] = [
  ['before', 'Before you install'],
  ['setup', 'Set up the factory'],
  ['blueprints', 'Teach it your loops'],
  ['operate', 'Run it day to day'],
];
const AGENTS: [string, string][] = [['claude', 'Claude Code'], ['codex', 'Codex'], ['pi', 'Pi']];
const address = (slug: string) => `https://docs.tokdio.com/agents/${slug}.md`;

/** The script library: pick one, read it, copy it. */
export default function AgentScripts(): ReactNode {
  const [slug, setSlug] = useState(ALL[0]?.slug);
  const [agent, setAgent] = useState('claude');
  const [copied, copy] = useCopy();
  const at = useMemo(() => ALL.find((s) => s.slug === slug) ?? ALL[0], [slug]);
  if (!at) return null;
  const command = `${agent} "Read ${address(at.slug)} and follow it"`;
  return (
    <div className={styles.library}><div className={styles.panes}>
      <div className={styles.shelf} tabIndex={-1}>
        {STAGES.map(([key, label]) => (
          <section key={key} aria-label={label}>
            <h3>{label}</h3>
            <ul>
              {ALL.filter((s) => s.stage === key).map((s) => (
                <li key={s.slug}>
                  <button type="button" aria-pressed={s.slug === at.slug} className={clsx(s.slug === at.slug && styles.on)} onClick={() => setSlug(s.slug)}>
                    {s.title}
                    {s.needs === 'nothing' && <small>No install needed</small>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className={styles.reader}>
        <div className={styles.about}>
          <h4>{at.title}</h4>
          <p>{at.summary}</p>
          <dl>
            <div><dt>Changes</dt><dd>{at.changes}</dd></div>
            <div><dt>Needs</dt><dd>{at.needs === 'nothing' ? 'Only your coding agent. Works before you have sindri.' : 'The sindri release, from early access.'}</dd></div>
          </dl>
        </div>
        <div className={styles.command}>
          <div className={styles.agents} role="group" aria-label="Your coding agent">
            {AGENTS.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={agent === key} className={clsx(agent === key && styles.on)} onClick={() => setAgent(key)}>{label}</button>
            ))}
          </div>
          <code>{command}</code>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => copy('command', command)}>{copyLabel(copied, 'command', 'Copy command')}</button>
            <button type="button" onClick={() => copy('script', at.body)}>{copyLabel(copied, 'script', 'Copy whole script')}</button>
            <a className={styles.file} href={`/agents/${at.slug}.md`} target="_blank" rel="noopener">Open as a file</a>
          </div>
          <span className="sr-only" role="status">{copied && !copied.startsWith('failed') ? 'Copied' : ''}</span>
        </div>
        <pre className={styles.body} tabIndex={0} aria-label={`Text of the script: ${at.title}`}>{at.body}</pre>
      </div>
    </div></div>
  );
}
