import {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import styles from './Levels.module.css';

const LEVELS = [
  {id: 'L0', name: 'Watch', line: 'It runs, reports what it finds, and fixes nothing further when CI goes red.'},
  {id: 'L1', name: 'Prepare', line: 'It opens a pull request and gets two tries at repairing a red CI. You merge.'},
  {id: 'L2', name: 'Persevere', line: 'It also waits out a model or forge outage and picks the work up again. You merge.'},
  {id: 'L3', name: 'Merge', line: 'It also merges its own pull request, once your required checks pass on that exact commit.'},
];
const NEVER = [
  ['Merge a protected path', 'CI, deploy and secret files, plus any path you add, always go to a person.'],
  ['Raise its own level', 'Levels live in a repository its bots can only read. If they could write to it, every level drops to L0.'],
  ['Overrule your CI', 'A pull request counts when your checks pass. The agent’s own report does not.'],
  ['Run a deploy', 'It stops at the pull request or the merge. Your release process stays yours.'],
];

export default function Levels(): ReactNode {
  const [at, setAt] = useState(1);
  return (
    <div className={styles.levels}>
      <fieldset className={styles.dial}>
        <legend>Set for one repository</legend>
        <div className={styles.steps}>
          {LEVELS.map((l, i) => (
            <label key={l.id} className={clsx(i <= at && styles.lit, i === at && styles.on)} style={{['--h' as string]: i + 1}}>
              <input type="radio" name="level" checked={i === at} onChange={() => setAt(i)} />
              <span>{l.id}</span>
              <strong>{l.name}</strong>
            </label>
          ))}
        </div>
        <p aria-live="polite">{LEVELS[at].line}</p>
        <pre>{`[repo."you/app"]\nceiling = "${LEVELS[at].id}"`}</pre>
      </fieldset>
      <div>
        <h3>At any level, it cannot</h3>
        <dl className={styles.never}>
          {NEVER.map(([t, d]) => (<div key={t}><dt>{t}</dt><dd>{d}</dd></div>))}
        </dl>
      </div>
    </div>
  );
}
