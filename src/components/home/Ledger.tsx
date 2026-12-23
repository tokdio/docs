import {useState, type ReactNode} from 'react';
import styles from './Ledger.module.css';

// Factory pull requests merged per day, 1 to 23 December 2026, counted from the
// forge on the evening of the 23rd. Test repository and scoreboard left out.
const DAYS = [0, 3, 8, 17, 2, 41, 12, 25, 37, 23, 2, 6, 4, 7, 5, 8, 5, 4, 2, 0, 12, 26, 17];
const MAX = Math.max(...DAYS);
const SUM = DAYS.reduce((a, b) => a + b, 0);

export default function Ledger(): ReactNode {
  const [on, setOn] = useState<number | null>(null);
  return (
    <figure className={styles.ledger}>
      <figcaption>
        <strong>{SUM} changes merged in 23 days</strong>
        <span aria-live="off">{on === null ? 'Pull requests by the factory, merged each day of December 2026' : `${on + 1} December: ${DAYS[on]} merged`}</span>
      </figcaption>
      <div className={styles.plot} aria-hidden="true" onPointerLeave={() => setOn(null)}>
        {DAYS.map((n, i) => (
          <div key={i} className={styles.day} data-on={on === i || undefined} onPointerEnter={() => setOn(i)}>
            {(n === MAX || on === i) && <b style={{bottom: `${(n / MAX) * 100}%`}}>{n}</b>}
            <i style={{height: `${(n / MAX) * 100}%`}} />
          </div>
        ))}
      </div>
      <div className={styles.axis} aria-hidden="true"><span>1 December</span><span>23 December</span></div>
      <details>
        <summary>See the numbers</summary>
        <table>
          <thead><tr><th scope="col">Day of December 2026</th><th scope="col">Merged</th></tr></thead>
          <tbody>{DAYS.map((n, i) => <tr key={i}><td>{i + 1}</td><td>{n}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
