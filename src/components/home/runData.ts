// One recorded run, on the factory's test repository, 23 December 2026, Nepal
// time. Minutes are from the signal's opening. The segments are drawn to scale.
export type Kind = 'work' | 'you' | 'wait';
export type Segment = {
  id: string;
  kind: Kind;
  from: number;
  to: number;
  clock: string;
  log: string;
  /** Seconds the replay spends here; a gate waits for an answer instead. */
  play: number;
};

export const TOTAL = 24.6;

export const SEGMENTS: Segment[] = [
  {id: 'issue', kind: 'wait', from: 0, to: 1.27, clock: '21:55', log: 'Issue taken, loop chosen by its label', play: 1.6},
  {id: 'plan1', kind: 'work', from: 1.27, to: 5.17, clock: '21:56', log: 'Agent researches and writes a plan', play: 4.2},
  {id: 'gate1', kind: 'you', from: 5.17, to: 6.02, clock: '22:00', log: 'Plan posted. A person decides', play: 0},
  {id: 'wait1', kind: 'wait', from: 6.02, to: 11.75, clock: '22:01', log: 'Sent back, waiting for a host', play: 1.4},
  {id: 'plan2', kind: 'work', from: 11.75, to: 13.7, clock: '22:07', log: 'Agent plans again with the remark', play: 3.4},
  {id: 'gate2', kind: 'you', from: 13.7, to: 14.23, clock: '22:09', log: 'New plan posted. A person decides', play: 0},
  {id: 'wait2', kind: 'wait', from: 14.23, to: 21, clock: '22:09', log: 'Approved, waiting for a host', play: 1.4},
  {id: 'build', kind: 'work', from: 21, to: 24.6, clock: '22:16', log: 'Agent builds exactly that plan', play: 5},
  {id: 'done', kind: 'you', from: 24.6, to: 24.6, clock: '22:20', log: 'CI passed. Pull request is yours', play: 0},
];

export const MATRIX: [string, boolean, boolean, boolean][] = [
  ['hi', true, true, false],
  ['welcome', true, true, false],
  ['thanks', true, true, false],
  ['cheer', true, false, false],
  ['bye', true, true, false],
  ['salute', true, true, false],
];

export const DIFF = [
  'check "greets a name with a space" "$(greet "Ada Lovelace")" "Good day, Ada Lovelace!"',
  'check "says hi friend when name is empty" "$(hi \'\')" "Hi, friend!"',
  'check "welcomes there when name is empty" "$(welcome \'\')" "Step right in, there!"',
  'check "thanks there when name is empty" "$(thanks \'\')" "Thanks a lot, there!"',
  'check "says three cheers there when no name" "$(cheer)" "Three cheers, there!"',
  'check "says three cheers there when name is empty" "$(cheer \'\')" "Three cheers, there!"',
  'check "says bye there when name is empty" "$(bye \'\')" "Bye, there!"',
  'check "salutes there when name is empty" "$(salute \'\')" "Salute, there!"',
];
