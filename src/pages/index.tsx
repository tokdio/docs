import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

// Minimal landing page: a list of the projects documented here.
export default function Home(): ReactNode {
  return (
    <Layout title="Documentation" description="Project documentation">
      <main className="container margin-vert--lg">
        <h1>Documentation</h1>
        <ul>
          <li>
            <Link to="/sindri/">sindri</Link>: a self-hosted software
            factory. A message comes in, a pull request comes out.
          </li>
        </ul>
      </main>
    </Layout>
  );
}
