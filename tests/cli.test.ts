import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRecords, parseArgs } from '../src/cli.ts';

test('parseArgs reads file event and limit', () => {
  const options = parseArgs(['stream.log', '--event', 'delta', '--limit', '2', '--pretty']);
  assert.equal(options.file, 'stream.log');
  assert.equal(options.event, 'delta');
  assert.equal(options.limit, 2);
  assert.equal(options.pretty, true);
});

test('parseArgs rejects a missing event', () => {
  assert.throws(() => parseArgs(['stream.log']), /--event/);
});

test('parseArgs rejects unknown flags', () => {
  assert.throws(() => parseArgs(['stream.log', '--event', 'delta', '--wat']), /unknown flag/);
});

test('formatRecords emits compact json lines', () => {
  const output = formatRecords([{ event: 'delta', id: 'a1' }], false);
  assert.equal(output, JSON.stringify({ event: 'delta', id: 'a1' }));
});

test('formatRecords emits pretty arrays', () => {
  const compact = JSON.stringify([{ event: 'delta' }]);
  const output = formatRecords([{ event: 'delta' }], true);
  assert.ok(output.length > compact.length);
  assert.ok(output.includes('  {'));
});