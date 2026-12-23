import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build, commandsIn, parse, raw} from './build.mjs';

const ref = {commands: [{name: 'doctor'}, {name: 'host-surrender|host-abort'}, {name: '--version'}]};
const file = (body, over = '') =>
  `---\ntitle: T\nsummary: S\nstage: setup\nneeds: release\nchanges: Nothing\norder: 1\n${over}---\n${body}`;

test('a valid script is parsed and headed by what it changes', () => {
  const [s] = build({a: file('Run `sindri doctor`.')}, ref);
  assert.equal(s.slug, 'a');
  assert.match(raw(s), /^# T\n\n> S\n>\n> Changes: Nothing\n\nRun/);
});
test('a command this release does not have is refused', () => {
  assert.throws(() => build({a: file('```sh\nsindri frobnicate\n```')}, ref), /no command "sindri frobnicate"/);
});
test('commands are read from code, not from prose', () => {
  assert.deepEqual(commandsIn('sindri runs well. `~/.local/state/sindri/bin/sindri doctor`'), ['doctor']);
});
test('a private host name is refused', () => {
  assert.throws(() => build({a: file('ssh vormir')}, ref), /private/);
});
test('an unknown key or a missing one is refused', () => {
  assert.throws(() => parse('a', file('x', 'extra: 1\n')), /unknown key extra/);
  assert.throws(() => parse('a', '---\ntitle: T\n---\nx'), /summary is missing/);
});
