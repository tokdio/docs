import type {ReactNode} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

// The four marks of the as-built rule (design D5). A page that describes
// something not proven says so at its top; a page for something not built is
// not published (it appears only on the roadmap).
export type Level = 'proven' | 'partial' | 'caution' | 'unbuilt';

const LABEL: Record<Level, string> = {
  proven: 'Proven',
  partial: 'Partly proven',
  caution: 'Caution',
  unbuilt: 'Not built or not verified',
};

export default function Status({
  level,
  children,
}: {
  level: Level;
  children?: ReactNode;
}): ReactNode {
  return (
    <div className={clsx(styles.box, styles[level])} role="note">
      <strong className={styles.label}>{LABEL[level]}.</strong>{' '}
      {children}
    </div>
  );
}

export function Badge({level}: {level: Level}): ReactNode {
  return (
    <span className={clsx(styles.badge, styles[level])}>{LABEL[level]}</span>
  );
}
