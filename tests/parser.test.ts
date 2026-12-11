import test from 'node:test';
import assert from 'node:assert/strict';
import { isStreamEvent, parseStream, selectEvents } from '../src/parser.ts';

const sample = [
  JSON.stringify({ event: 'delta', id: 'a1', payload: { text: 'hello' } }),
  JSON.stringify({ event: 'done', id: 'a2' }),
  JSON.stringify({ event: 'delta', id: 'a3', payload: { text: 'bye' } }),
  'not-json',
  JSON.stringify({ id: 'a4' }),
].join('\n');

test('parseStream keeps valid events and counts malformed lines', () => {
  const result = parseStream(sample);
  assert.equal(result.events.length, 3);
  assert.equal(result.malformed, 2);
});

test('selectEvents filters by event and respects limit', () => {
  const result = selectEvents(sample, 'delta', 1);
  assert.equal(result.records.length, 1);
  assert.equal(result.records[0].id, 'a1');
  assert.equal(result.ignored, 1);
  assert.equal(result.truncated, 1);
  assert.equal(result.malformed, 2);
});

test('selectEvents rejects invalid limits', () => {
  assert.throws(() => selectEvents('', 'delta', -1), /limit/);
});

test('selectEvents rejects an empty event name', () => {
  assert.throws(() => selectEvents('', ''), /event name/);
});

test('isStreamEvent requires a string event field', () => {
  assert.equal(isStreamEvent({ event: 'delta' }), true);
  assert.equal(isStreamEvent({ event: 1 }), false);
  assert.equal(isStreamEvent(null), false);
});