// Renders the Reference section from the document `sindri reference --json`
// prints (sindri's OpenSpec change add-docs-site, design D4). Pure functions:
// `render(reference, notes)` returns `{ "<page>.mdx": "<text>" }` and touches
// no file. `scripts/render-reference.mjs` reads and writes.
//
// The document says what a binary accepts; it carries no estate. `render`
// refuses a document that names one of the estate's own hosts or addresses,
// so a private name cannot reach a public page.

export const SCHEMA = 1;

// Names of the owner's own estate. The reference is made from the binary and
// should hold none; if one ever does, the build stops here.
const PRIVATE_NAMES = [
  'git.home',
  'nas.home',
  'maveth',
  'vormir',
  'titan',
  'aakon',
  'shuri',
  'cosmo',
  'mimir',
];

// The pages, in the sidebar's order. A page's notes are hand-written text kept
// in `reference-notes/<page>.md` and added at its end.
export const PAGES = [
  'commands',
  'estate-toml',
  'policy-files',
  'environment',
  'record-events',
  'forge-support',
];

export class ReferenceError extends Error {}

/** Escapes text for an MDX table cell or paragraph; keeps `code` spans. */
export function esc(text) {
  return String(text)
    .split('`')
    .map((part, i) =>
      i % 2 === 1
        ? part.replaceAll('|', '\\|')
        : part
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('{', '&#123;')
            .replaceAll('}', '&#125;')
            .replaceAll('|', '\\|'),
    )
    .join('`');
}

/** A code span for a cell: the text is literal, only `|` needs a backslash. */
export function code(text) {
  return `\`${String(text).replaceAll('|', '\\|')}\``;
}

function table(head, rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`;
  return [
    line(head),
    line(head.map(() => '---')),
    ...rows.map((r) => line(r)),
  ].join('\n');
}

function need(value, what) {
  if (value === undefined || value === null) {
    throw new ReferenceError(`reference.json has no ${what}`);
  }
  return value;
}

function checkReference(ref) {
  if (ref === null || typeof ref !== 'object') {
    throw new ReferenceError('reference.json is not an object');
  }
  if (ref.schema !== SCHEMA) {
    throw new ReferenceError(
      `reference.json has schema ${ref.schema}; this site reads schema ${SCHEMA}`,
    );
  }
  for (const part of [
    'sindri',
    'commands',
    'estate',
    'policy_files',
    'environment',
    'record',
    'forges',
  ]) {
    need(ref[part], part);
  }
  const text = JSON.stringify(ref).toLowerCase();
  for (const name of PRIVATE_NAMES) {
    if (text.includes(name)) {
      throw new ReferenceError(
        `reference.json names "${name}", which belongs to an estate; the site shows example names only`,
      );
    }
  }
}

function front(id, title, feature) {
  return [
    '---',
    `id: ${id}`,
    `title: ${JSON.stringify(title)}`,
    `feature: ${feature}`,
    'status_source: reference.json, made by sindri reference --json',
    // The page is generated; there is no file to edit.
    'custom_edit_url: null',
    '---',
    '',
  ].join('\n');
}

function banner(ref, page) {
  const { version, commit } = ref.sindri;
  const seen =
    page === 'forge-support'
      ? 'What has been seen working is the status row.'
      : 'What has been seen working is on the guides and in [Forge support](forge-support.mdx).';
  return (
    `*Generated from \`sindri reference --json\` of sindri ${esc(version)} ` +
    `(commit \`${esc(commit)}\`). It lists what that binary accepts. ${seen}*\n`
  );
}

function withNotes(page, body, notes) {
  const n = notes[page];
  if (!n || !n.trim()) return body;
  return `${body}\n## Notes\n\n*Written by hand; not generated.*\n\n${n.trim()}\n`;
}

// ---- commands ---------------------------------------------------------

function commands(ref) {
  const rows = ref.commands.map((c) => [
    code(c.usage),
    esc(c.about),
    c.options.length === 0
      ? ''
      : c.options.map((o) => `${code(o.flag)} ${esc(o.about)}`).join('<br />'),
  ]);
  return [
    front('commands', 'Commands', 'command line'),
    banner(ref, 'commands'),
    table(['Command', 'Does', 'Options'], rows),
    '',
  ].join('\n');
}

// ---- a table of keys --------------------------------------------------

function keyTable(t) {
  const note = t.keys_are_chosen
    ? '\nThe keys of this table are names you choose.\n'
    : '';
  const rows = t.keys.map((k) => [
    code(k.key),
    esc(k.type),
    k.required ? 'yes' : 'no',
    k.default ? code(k.default) : '',
    esc(k.about),
  ]);
  return `${esc(t.about)}\n${note}\n${table(
    ['Key', 'Type', 'Required', 'Default', 'Meaning'],
    rows,
  )}\n`;
}

function heading(level, path) {
  return `${'#'.repeat(level)} ${path === '(top level)' ? 'Top level' : code(path)}`;
}

function estate(ref) {
  const parts = ref.estate.tables.map(
    (t) => `${heading(2, t.path)}\n\n${keyTable(t)}`,
  );
  return [
    front('estate-toml', 'estate.toml', 'estate file'),
    banner(ref, 'estate-toml'),
    'The file is parsed strictly: a key not listed here is an error that names it.\n',
    ...parts,
  ].join('\n');
}

function policy(ref) {
  const files = ref.policy_files.map((f) => {
    const tables = f.tables.map(
      (t) => `${heading(3, t.path)}\n\n${keyTable(t)}`,
    );
    return `## ${code(f.file)}\n\n${esc(f.about)}\n\n${tables.join('\n')}`;
  });
  return [
    front(
      'policy-files',
      'Policy files',
      'autonomy.toml, inbox.toml, follow.toml, judge.toml',
    ),
    banner(ref, 'policy-files'),
    ...files,
  ].join('\n');
}

// ---- environment ------------------------------------------------------

const SETS = [
  ['run-setting', 'Settings of a run', 'These stay in the environment.'],
  [
    'estate-name',
    'Names that `estate.toml` holds',
    'Each overrides its key of `estate.toml`. Set the key in the file; the variable is read for now.',
  ],
  [
    'internal',
    "Passed between sindri's own processes",
    'Not set by hand.',
  ],
];

function environment(ref) {
  const sections = SETS.map(([set, title, about]) => {
    const rows = ref.environment.filter((e) => e.set === set);
    if (rows.length === 0) return '';
    const withKey = set === 'estate-name';
    const body = table(
      withKey ? ['Variable', 'Estate key', 'Meaning'] : ['Variable', 'Meaning'],
      rows.map((e) =>
        withKey
          ? [code(e.name), code(e.estate_key), esc(e.about)]
          : [code(e.name), esc(e.about)],
      ),
    );
    return `## ${esc(title)}\n\n${esc(about)}\n\n${body}\n`;
  }).filter(Boolean);
  return [
    front('environment', 'Environment', 'environment variables'),
    banner(ref, 'environment'),
    ...sections,
  ].join('\n');
}

// ---- record events ----------------------------------------------------

function events(ref) {
  const { marker, header, events: list } = ref.record;
  const fields = table(
    ['Key', 'Written', 'Meaning'],
    header.map((h) => [
      code(h.key),
      h.always ? 'on every event' : 'when set',
      esc(h.about),
    ]),
  );
  const rows = table(
    ['Event', 'Meaning'],
    list.map((e) => [code(e.name), esc(e.about)]),
  );
  return [
    front('record-events', 'Record events', 'the record'),
    banner(ref, 'record-events'),
    `Each comment the factory writes on a record starts with a header ${code(marker)}. The event names are the ones listed below; the header's keys are:\n`,
    fields,
    '\n## Events\n',
    rows,
    '',
  ].join('\n');
}

// ---- forge support ----------------------------------------------------

const LEVEL = new Map([
  ['\u2705', 'proven'],
  ['\u{1F7E1}', 'partial'],
  ['\u26A0', 'caution'],
  ['\u274C', 'unbuilt'],
]);

/** The badge level of a status mark; a mark the site does not know is an error. */
export function levelOf(mark) {
  const level = LEVEL.get(String(mark).replace(/\uFE0F/g, '').trim());
  if (!level) {
    throw new ReferenceError(`the forge status mark ${JSON.stringify(mark)} is not one of the four`);
  }
  return level;
}

function holdText(h) {
  if (h.how === 'title-prefix') return `a title prefix, ${code(h.prefix)}`;
  if (h.how === 'title-draft') return `a draft title, ${code(h.prefix)}`;
  return 'a draft state';
}

const CAP_TEXT = {
  hold: holdText,
  rerun: (v) =>
    ({
      'whole-run': 'the whole run',
      'failed-jobs': 'the failed jobs',
      'one-job': 'one job',
      none: 'none',
    })[v] ?? esc(v),
  update: (v) => (v.length === 0 ? 'in the clone, then pushed' : v.join(', ')),
};

function capText(name, value) {
  if (value === null || value === undefined) return 'no adapter';
  if (CAP_TEXT[name]) return CAP_TEXT[name](value);
  if (typeof value === 'boolean') return value ? 'yes' : 'no';
  return esc(value);
}

function forges(ref) {
  const { kinds, capabilities } = ref.forges;
  const head = ['', ...kinds.map((k) => esc(k.kind))];
  const status = [
    'Status',
    ...kinds.map((k) => {
      if (!k.status) return 'not stated';
      return `<Badge level="${levelOf(k.status.mark)}"/> ${esc(k.status.text)}`;
    }),
  ];
  const rows = capabilities.map((c) => [
    esc(c.about),
    ...kinds.map((k) =>
      k.capabilities ? capText(c.name, k.capabilities[c.name]) : 'no adapter',
    ),
  ]);
  return [
    front('forge-support', 'Forge support', 'forge port'),
    "import {Badge} from '@site/src/components/Status';\n",
    banner(ref, 'forge-support'),
    'The status row is the first line of sindri\'s own as-built note for the forge port. The rows below it are what each adapter declares it can do, so "supported" cannot be written here before the adapter says so.\n',
    table(head, [status, ...rows]),
    '',
  ].join('\n');
}

/**
 * The pages of the Reference section, from the parsed reference.json and the
 * hand-written notes (`{ page: text }`).
 */
export function render(ref, notes = {}) {
  checkReference(ref);
  const built = {
    commands: commands(ref),
    'estate-toml': estate(ref),
    'policy-files': policy(ref),
    environment: environment(ref),
    'record-events': events(ref),
    'forge-support': forges(ref),
  };
  const out = {};
  for (const page of PAGES) {
    out[`${page}.mdx`] = withNotes(page, built[page], notes);
  }
  return out;
}
