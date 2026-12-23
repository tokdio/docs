import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import clsx from 'clsx';
import {DIFF, MATRIX, SEGMENTS, TOTAL} from './runData';
import styles from './Run.module.css';

const index = (id: string) => SEGMENTS.findIndex((s) => s.id === id);
const LAST = SEGMENTS.length - 1;
const pct = (m: number) => `${((m / TOTAL) * 100).toFixed(2)}%`;
// The light the hot stretches throw on what is around them.
const GLOW = `linear-gradient(90deg, ${SEGMENTS.slice(0, LAST)
  .map((s) => `${s.kind === 'work' ? '#ff9a3c' : 'transparent'} ${pct(s.from)} ${pct(s.to)}`)
  .join(', ')})`;

function Missing({ok}: {ok: boolean}) {
  return <td className={ok ? styles.has : styles.gap}>{ok ? 'yes' : 'missing'}</td>;
}

function PlanOne() {
  return (
    <>
      <h3>Seven checks are missing</h3>
      <table className={styles.matrix}>
        <thead>
          <tr><th scope="col">Function</th><th scope="col">Name</th><th scope="col">No name</th><th scope="col">Empty name</th></tr>
        </thead>
        <tbody>
          {MATRIX.map(([fn, a, b, c]) => (
            <tr key={fn}><th scope="row">{fn}</th><Missing ok={a} /><Missing ok={b} /><Missing ok={c} /></tr>
          ))}
        </tbody>
      </table>
      <p>
        <strong>Why it matters.</strong> The agent broke these six functions, one at a
        time, in a scratch copy. The old tests still passed every time.
      </p>
    </>
  );
}

function PlanTwo() {
  return (
    <>
      <h3>Eight new checks, 36 becomes 44</h3>
      <p className={styles.added}>
        New since the first plan: <code>greet "Ada Lovelace"</code> keeps the space. Take
        the quotes out of the script and this check fails.
      </p>
      <dl className={styles.facts}>
        <div><dt>Will change</dt><dd><code>test.sh</code>, eight new lines</dd></div>
        <div><dt>Will not change</dt><dd><code>greet.sh</code>, the existing checks, the workflows</dd></div>
        <div><dt>How it is checked</dt><dd>44 <code>ok</code> lines, and each new check seen to fail first</dd></div>
      </dl>
    </>
  );
}

export default function Run(): ReactNode {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lines, setLines] = useState(0);
  const [strayed, setStrayed] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const bench = useRef<HTMLDivElement>(null);
  const seg = SEGMENTS[at];
  const started = at > 0 || playing;

  const paint = useCallback((i: number, p: number) => {
    progress.current = p;
    const el = bar.current;
    if (!el) return;
    const s = SEGMENTS[i];
    // With reduced motion the bar steps from stage to stage and nothing slides.
    const shown = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : p;
    el.style.setProperty('--p', String(shown));
    el.style.setProperty('--head', String((s.from + (s.to - s.from) * shown) / TOTAL));
  }, []);

  const go = useCallback((i: number, play: boolean) => {
    paint(i, 0);
    setLines(0);
    setStrayed(null);
    setAt(i);
    setPlaying(play && SEGMENTS[i].play > 0);
  }, [paint]);

  // The replay clock. It writes one custom property a frame and changes state
  // only when a segment ends or a line of the diff appears.
  useEffect(() => {
    if (!playing) return;
    const s = SEGMENTS[at];
    let frame = 0;
    let before = performance.now();
    let shown = -1;
    const tick = (now: number) => {
      const p = Math.min(1, progress.current + (now - before) / 1000 / s.play);
      before = now;
      paint(at, p);
      if (s.id === 'build') {
        const n = Math.round(p * DIFF.length);
        if (n !== shown) setLines((shown = n));
      }
      if (p < 1) frame = requestAnimationFrame(tick);
      else go(at + 1, true);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, at, go, paint]);

  // Sparks fly only while the agent works, and never with reduced motion.
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const wide = el.clientWidth;
    const high = el.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = wide * dpr;
    el.height = high * dpr;
    ctx.scale(dpr, dpr);
    if (!playing || seg.kind !== 'work' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    type Spark = {x: number; y: number; vx: number; vy: number; life: number; size: number};
    let sparks: Spark[] = [];
    let frame = 0;
    let strike = 0;
    let before = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      strike -= dt;
      const x = ((seg.from + (seg.to - seg.from) * progress.current) / TOTAL) * wide;
      if (strike <= 0) {
        strike = 0.34 + Math.random() * 0.12;
        for (let i = 0; i < 26; i++) {
          const a = -Math.PI * (0.1 + Math.random() * 0.8);
          const v = 90 + Math.random() * 260;
          sparks.push({x, y: high - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + Math.random() * 0.5, size: 0.8 + Math.random() * 1.4});
        }
      }
      ctx.clearRect(0, 0, wide, high);
      sparks = sparks.filter((s) => (s.life -= dt) > 0 && s.y < high);
      ctx.lineCap = 'round';
      for (const s of sparks) {
        s.vy += 620 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.min(1, s.life * 3);
        ctx.strokeStyle = s.life > 0.45 ? '#fff1d6' : '#ffbb68';
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, wide, high);
    };
  }, [playing, seg]);

  const answer = (key: 'a' | 'b' | 'revise') => {
    const recorded = seg.id === 'gate1' ? 'revise' : 'a';
    if (key === recorded) {
      go(at + 1, true);
      bench.current?.focus({preventScroll: true});
      return;
    }
    if (key === 'b') setStrayed('That would end it here: nothing is built, and the plan stays on the issue. On the real run the person kept going.');
    else if (key === 'a') setStrayed('That would start one build from this exact plan. On the real run the person sent it back first, and gained an eighth check.');
    else setStrayed('That would ask for a third plan. Three revisions are allowed. On the real run the person approved this one.');
  };

  const gate = seg.id === 'gate1' || seg.id === 'gate2';

  return (
    <section className={styles.run} aria-labelledby="run-title">
      <div className={styles.head}>
        <h2 id="run-title">One real run, drawn to scale</h2>
        <p>
          25 minutes on 23 December 2026, on our test repository. The metal glows where the
          agent worked. The two pale cuts are where it waited for a person&rsquo;s answer.
        </p>
        <div className={styles.controls}>
          {at === LAST ? (
            <button type="button" className={styles.primary} onClick={() => go(0, true)}>Run it again</button>
          ) : gate ? (
            <p>The run is waiting for you. Answer it below.</p>
          ) : (
            <button type="button" className={styles.primary} onClick={() => setPlaying(!playing)}>
              {playing ? 'Pause' : at === 0 ? 'Start the run' : 'Continue'}
            </button>
          )}
        </div>
      </div>

      <div ref={bar} className={styles.barWrap}>
        <div className={clsx(styles.glow, started && at < LAST && styles.travel)} style={{backgroundImage: GLOW}} aria-hidden="true" />
        <canvas ref={canvas} className={styles.sparks} aria-hidden="true" />
        <div className={styles.bar} role="img" aria-label="Timeline of 25 minutes: planning 4 minutes, a person decides, waiting 6, planning 2, a person approves, waiting 7, building 4.">
          {SEGMENTS.slice(0, LAST).map((s, i) => (
            <span
              key={s.id}
              className={clsx(styles.seg, styles[s.kind], started && i < at && styles.past, started && i === at && styles.now, !started && styles.rest)}
              style={{flexGrow: s.to - s.from}}
            />
          ))}
          <i className={clsx(styles.headmark, started && styles.on)} />
        </div>
        <ul className={styles.key}>
          <li className={styles.keyWork}>Agent working</li>
          <li className={styles.keyYou}>A person decides</li>
          <li className={styles.keyWait}>Waiting for a host</li>
        </ul>
      </div>

      <div className={styles.stage}>
        <ol className={styles.log} aria-label="The record of the run">
          {SEGMENTS.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={clsx(i === at && styles.current, i > at && styles.ahead)} aria-current={i === at ? 'step' : undefined} onClick={() => go(i, false)}>
                <time>{s.clock}</time>
                <span>{s.log}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={styles.bench} ref={bench} tabIndex={-1} aria-live="polite">
          {seg.id === 'issue' && (
            <article className={styles.paper}>
              <p className={styles.from}>Issue, labelled <code>loop:researched-fix</code></p>
              <h3>test.sh does not check every function of greet.sh in the same three cases</h3>
              <p>
                Find out which cases are missing for which functions, and add the missing
                checks, in the style of the ones there. Do not change greet.sh.
              </p>
            </article>
          )}
          {seg.id === 'plan1' && (
            <div className={styles.iron}>
              <h3>Reading before writing</h3>
              <p>
                A fresh clone on your own machine. The agent reproduces the problem, finds the
                cause and writes a plan. In this stage a code change fails the run.
              </p>
            </div>
          )}
          {(seg.id === 'gate1' || seg.id === 'gate2') && (
            <article className={styles.paper}>
              <p className={styles.from}>Plan, posted on the issue</p>
              {seg.id === 'gate1' ? <PlanOne /> : <PlanTwo />}
              <div className={styles.answers}>
                <p>Your call. Answer with one comment:</p>
                <button type="button" onClick={() => answer('a')}><code>sindri: a</code> Approve</button>
                <button type="button" onClick={() => answer('revise')}><code>sindri: revise</code> Ask for one more check</button>
                <button type="button" onClick={() => answer('b')}><code>sindri: b</code> Stop</button>
              </div>
              {strayed && (
                <p className={styles.strayed}>
                  {strayed}{' '}
                  <button type="button" onClick={() => go(at + 1, true)}>Follow the recording</button>
                </p>
              )}
            </article>
          )}
          {seg.id === 'wait1' && (
            <article className={styles.paper}>
              <p className={styles.from}>Comment by a person</p>
              <p className={styles.quote}>
                sindri: revise keep the seven checks as planned, and add one more: that greet
                keeps a name with a space, so the quoting is covered too.
              </p>
            </article>
          )}
          {seg.id === 'plan2' && (
            <div className={styles.iron}>
              <h3>A new plan, not a patched one</h3>
              <p>
                Asking for a change returns the work to planning. The new plan has its own
                fingerprint and needs its own approval.
              </p>
            </div>
          )}
          {seg.id === 'wait2' && (
            <article className={styles.paper}>
              <p className={styles.from}>Comment by a person</p>
              <p className={styles.quote}>sindri: a</p>
              <p>One build may now start, from the text with fingerprint f808f2d136a3 and no other.</p>
            </article>
          )}
          {seg.id === 'build' && (
            <div className={styles.iron}>
              <h3>test.sh</h3>
              <pre className={styles.diff}>
                {DIFF.map((l, i) => (
                  <span key={l} className={i < (playing ? lines : DIFF.length) ? styles.in : undefined}>+ {l}{'\n'}</span>
                ))}
              </pre>
            </div>
          )}
          {seg.id === 'done' && (
            <article className={styles.paper}>
              <p className={styles.from}>Pull request, opened by the factory</p>
              <h3>test.sh: check the missing name cases</h3>
              <ul className={styles.checks}>
                <li>Your CI passed on this exact commit</li>
                <li>44 checks run, none failed</li>
                <li>Each empty-name check was first seen to fail on broken code</li>
                <li>It says what it could not check itself: the lint step, left to CI</li>
              </ul>
              <p>Built from the approved plan, linked to the comment that approved it. You merge.</p>
            </article>
          )}
        </div>
      </div>

    </section>
  );
}
