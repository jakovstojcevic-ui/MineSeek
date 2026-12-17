import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStoredIds, toggleCompareId, recordRecentId, formatServerAddress, buildServerProfileUrl } from './server-features.js';

test('parseStoredIds safely rejects malformed and non-array storage', () => {
  assert.deepEqual(parseStoredIds('{broken'), []);
  assert.deepEqual(parseStoredIds('null'), []);
  assert.deepEqual(parseStoredIds(JSON.stringify(['a', 'a', 2, '', 'b'])), ['a', 'b']);
});

test('toggleCompareId adds unique ids, removes selected ids, and caps at three', () => {
  assert.deepEqual(toggleCompareId(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggleCompareId(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(toggleCompareId(['a', 'b', 'c'], 'd'), ['a', 'b', 'c']);
});

test('recordRecentId moves the latest profile to the front and keeps six', () => {
  assert.deepEqual(recordRecentId(['a', 'b', 'c'], 'b'), ['b', 'a', 'c']);
  assert.deepEqual(recordRecentId(['a', 'b', 'c', 'd', 'e', 'f'], 'g'), ['g', 'a', 'b', 'c', 'd', 'e']);
});

test('formatServerAddress preserves explicit ports and appends non-default ports', () => {
  assert.equal(formatServerAddress('play.example'), 'play.example');
  assert.equal(formatServerAddress('play.example', 25570), 'play.example:25570');
  assert.equal(formatServerAddress('play.example:25580', 25570), 'play.example:25580');
  assert.equal(formatServerAddress(''), '');
});

test('buildServerProfileUrl creates a shareable profile URL', () => {
  assert.equal(buildServerProfileUrl('https://mineseek.test/', 'my-server'), 'https://mineseek.test/servers/my-server');
});
