import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import AgentScripts from '@site/src/components/AgentScripts';
import Ledger from '@site/src/components/home/Ledger';
import Levels from '@site/src/components/home/Levels';
import Loops from '@site/src/components/home/Loops';
import Run from '@site/src/components/home/Run';
import {copyLabel, useCopy} from '@site/src/lib/useCopy';
import styles from './index.module.css';

const ASK = 'Read https://docs.tokdio.com/agents/check-readiness.md and follow it';
const ACCESS = 'https://tokdio.com/sindri/';

const RESULTS = [
  ['Under 45 minutes', 'each, for five production errors: cause found, fixed with a new test, CI green, merged'],
  ['Under 3 days', 'for 15 planned features of one product, built in order, each tested before it merged'],
  ['13 minutes', 'to answer a sign-in error with 76 tests: already fixed. It changed nothing, and said so'],
];

export default function Home(): ReactNode {
  const [copied, copy] = useCopy();
  return (
    <Layout title="sindri, the software factory you run yourself" description="Assign an issue. sindri plans it, builds it on your own machines and brings back a pull request your CI has judged. Documentation, blueprints and scripts your coding agent can follow.">
      <main className={styles.home}>
        <div className={styles.dark}>
          <div className={styles.wrap}>
            <header className={styles.hero}>
              <h1><span>Assign the issue.</span> <span>Get back a pull request.</span></h1>
              <div>
                <p>
                  sindri is a software factory that runs on your own machines. It plans the
                  work, waits for your yes when the work needs one, builds it, and lets your
                  own CI decide whether it is good.
                </p>
                <div className={styles.ask}>
                  <p id="ask">Is your repository ready? Ask the coding agent you already use:</p>
                  <code>{ASK}</code>
                  <div>
                    <button type="button" aria-describedby="ask" onClick={() => copy('ask', ASK)}>{copyLabel(copied, 'ask', 'Copy the request')}</button>
                    <Link href={ACCESS}>Get early access</Link>
                  </div>
                </div>
              </div>
            </header>
            <Run />
          </div>
        </div>

        <div className={styles.light}>
          <section className={styles.wrap} aria-labelledby="loops">
            <div className={styles.intro}>
              <h2 id="loops">A typo and an outage should not take the same road</h2>
              <p>
                A blueprint is a file you own that says which path each kind of work takes. An
                agent does the work inside a step. Code, never the model, picks the next step.
              </p>
            </div>
            <Loops />
          </section>
        </div>

        <div className={styles.light}>
          <section className={styles.wrap} aria-labelledby="scripts">
            <div className={styles.intro}>
              <h2 id="scripts">Let your agent do the setup</h2>
              <p>
                Every step of owning a factory, written as a brief for a coding agent. Copy one
                line. It shows you each change first and stops at the decisions that are yours.
              </p>
            </div>
            <div className={styles.shelf}><AgentScripts /></div>
          </section>
        </div>

        <div className={styles.dark}>
          <section className={styles.wrap} aria-labelledby="levels">
            <div className={styles.intro}>
              <h2 id="levels">You decide how far it may go</h2>
              <p>
                A prototype and a payroll system deserve different trust, so the level is set
                for each repository. Start low and raise it when the record earns it.
              </p>
            </div>
            <Levels />
          </section>
        </div>

        <div className={styles.light}>
          <section className={styles.wrap} aria-labelledby="results">
            <h2 id="results">What it has done for our own products</h2>
            <div className={styles.results}>
              <Ledger />
              <dl>
                {RESULTS.map(([n, t]) => (<div key={n}><dt>{n}</dt><dd>{t}</dd></div>))}
              </dl>
            </div>
            <p className={styles.method}>
              Across 14 of our own codebases; about 100 of the changes improved sindri itself.{' '}
              <Link to="/sindri/why/results">How we counted, and what the numbers do not show</Link>
            </p>
          </section>
        </div>

        <div className={styles.heat}>
          <section className={styles.wrap} aria-labelledby="next">
            <h2 id="next">Start with the question you would ask first</h2>
            <div className={styles.readers}>
              <div>
                <h3>You own the product</h3>
                <ul>
                  <li><Link to="/sindri/why/product-owners">What do I hand over, and what stays mine?</Link></li>
                  <li><Link to="/sindri/why/questions-to-ask">What should I ask any software factory?</Link></li>
                  <li><Link to="/sindri/use/give-it-work">How do I give it work?</Link></li>
                </ul>
              </div>
              <div>
                <h3>You run the engineering</h3>
                <ul>
                  <li><Link to="/sindri/why/engineering-teams">Can it merge something bad?</Link></li>
                  <li><Link to="/sindri/operate/security-model">What can the agent reach?</Link></li>
                  <li><Link to="/sindri/quickstart">How do I run it on one machine?</Link></li>
                </ul>
              </div>
              <div>
                <h3>You work alone</h3>
                <ul>
                  <li><Link to="/sindri/why/who-it-fits">Am I ready for a factory?</Link></li>
                  <li><Link to="/sindri/why/who-it-fits#for-a-company-or-for-you-alone">How far should I let it go?</Link></li>
                  <li><Link to="/sindri/agents">Can my own agent set it up?</Link></li>
                </ul>
              </div>
              <p>
                <span>
                  sindri is shared through early access, and a place comes with the release binary.
                  Tell us the job nobody has had time for.
                </span>
                <Link className={styles.cta} href={ACCESS}>Get early access</Link>
              </p>
            </div>
          </section>
        </div>
      </main>
    </Layout>
  );
}
