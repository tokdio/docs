import {useState, type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './Loops.module.css';

type Stop = {name: string; who: 'work' | 'you' | 'ci'; says: string; lines: number[]; back?: boolean};
type Loop = {id: string; label: string; when: string; starts: ReactNode; stops: Stop[]; yaml: string; to: string};

const LOOPS: Loop[] = [
  {
    id: 'direct', label: 'Direct fix', when: 'A small, clear fix',
    starts: <>The default, or the label <code>loop:direct-fix</code></>,
    to: '/sindri/blueprints/direct-fix',
    stops: [
      {name: 'Build', who: 'work', says: 'The smallest change that fixes the cause, with a test that fails without it. Or a measured report that nothing needs changing.', lines: [1, 2, 3, 4]},
      {name: 'Your CI', who: 'ci', says: 'Your own checks judge the pull request. The agent saying it works counts for nothing.', lines: [5]},
      {name: 'You', who: 'you', says: 'You review and merge, or let the factory merge where you have allowed it.', lines: [6]},
    ],
    yaml: `stages:
  build:
    worker: dwarf
    prompt: { file: stages/build.md }
    outputs: A pull request, or a measured no-change report.
    x-sindri: { kind: build }
    to: end`,
  },
  {
    id: 'urgent', label: 'Urgent bug', when: 'Production is hurting',
    starts: <>The label <code>urgent</code>, set by a person you listed</>,
    to: '/sindri/blueprints/urgent-bug',
    stops: [
      {name: 'Hotfix', who: 'work', says: 'Reads the code and the last deploy, makes the smallest fix that stops the failure, and says what is left for later. You are told the moment it starts.', lines: [1, 2, 3, 4]},
      {name: 'Your CI', who: 'ci', says: 'Urgent changes the order of the queue and who is told. It does not lower one check.', lines: [5]},
      {name: 'You', who: 'you', says: 'You are told again when the pull request is green, and at every stop that needs you.', lines: [6]},
    ],
    yaml: `stages:
  hotfix:
    worker: dwarf
    prompt: { file: stages/hotfix.md }
    outputs: A pull request with the smallest fix.
    x-sindri: { kind: build }
    to: end`,
  },
  {
    id: 'research', label: 'Researched fix', when: 'Nobody is sure of the cause',
    starts: <>The label <code>loop:researched-fix</code></>,
    to: '/sindri/blueprints/researched-fix',
    stops: [
      {name: 'Plan', who: 'work', says: 'Finds the cause with evidence and writes what will change, what will not, and how it will be checked. A code change in this stage fails the run.', lines: [1, 2, 3]},
      {name: 'Approve', who: 'you', back: true, says: 'You approve this exact plan, send it back with a remark, or stop it. Reviewing a page beats reviewing a 900-line diff built on a wrong guess.', lines: [4, 5, 6, 9, 11, 13]},
      {name: 'Build', who: 'work', says: 'A new run that starts from the approved plan and nothing else. If the plan turns out wrong, it says so and returns to planning.', lines: [7, 8, 9]},
      {name: 'Your CI', who: 'ci', says: 'The same checks as every other change.', lines: []},
      {name: 'You', who: 'you', says: 'The pull request links the plan and names who approved it.', lines: []},
    ],
    yaml: `stages:
  plan:
    worker: dwarf
    prompt: { file: stages/plan.md }
    gates:
      plan-approval:
        prompt: Approve this exact plan, say what to change, or stop.
    to:
      - stage: build
        x-sindri: { gate: plan-approval, answer: approved }
      - stage: plan
        x-sindri: { gate: plan-approval, answer: revise }
      - stage: end
        x-sindri: { gate: plan-approval, answer: stop }`,
  },
];

export default function Loops(): ReactNode {
  const [id, setId] = useState('research');
  const [stop, setStop] = useState(1);
  const loop = LOOPS.find((l) => l.id === id)!;
  const here = loop.stops[Math.min(stop, loop.stops.length - 1)];
  return (
    <div className={styles.loops}>
      <fieldset className={styles.pick}>
        <legend className="sr-only">Kind of work</legend>
        {LOOPS.map((l) => (
          <label key={l.id} className={clsx(l.id === id && styles.on)}>
            <input type="radio" name="loop" value={l.id} checked={l.id === id} onChange={() => { setId(l.id); setStop(0); }} />
            <strong>{l.when}</strong>
            <span>{l.label}</span>
          </label>
        ))}
      </fieldset>

      <div className={styles.path}>
        <p className={styles.starts}>Starts with: {loop.starts}</p>
        <ol className={styles.stops}>
          {loop.stops.map((s, i) => (
            <li key={s.name + i} className={clsx(styles[s.who], s === here && styles.here)}>
              <button type="button" aria-pressed={s === here} onClick={() => setStop(i)}>{s.name}</button>
              {s.back && <span className={styles.back}>or back to the plan</span>}
            </li>
          ))}
        </ol>
        <p className={styles.says} aria-live="polite">{here.says}</p>
        <Link to={loop.to}>Read the {loop.label.toLowerCase()} loop</Link>
      </div>

      <pre className={styles.yaml} aria-label={`The ${loop.label} loop in factory.yaml, shortened`} tabIndex={0}>
        {loop.yaml.split('\n').map((l, i) => (
          <span key={i} className={clsx(here.lines.includes(i) && styles.lit)}>{l}{'\n'}</span>
        ))}
      </pre>
    </div>
  );
}
