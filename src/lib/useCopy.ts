import {useCallback, useEffect, useRef, useState} from 'react';

/** Copies text and says which item was copied for two seconds. */
export function useCopy(): [string | null, (id: string, text: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback((id: string, text: string) => {
    const done = (state: string) => {
      setCopied(state);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2000);
    };
    if (!navigator.clipboard) return done(`failed:${id}`);
    navigator.clipboard.writeText(text).then(
      () => done(id),
      () => done(`failed:${id}`),
    );
  }, []);
  return [copied, copy];
}

export function copyLabel(copied: string | null, id: string, label: string): string {
  if (copied === id) return 'Copied';
  if (copied === `failed:${id}`) return 'Copy blocked: select the text';
  return label;
}
