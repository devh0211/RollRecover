import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCards } from '../src/engine/recovery/cards.recovery.js';
import { option } from './fixtures.engine.js';

test('cards handle empty options and deduplicate selections', () => {
  assert.deepEqual(buildCards('R1', [], null), []);
  const single = option();
  const cards = buildCards('R1', [single], single.id);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].recommended, true);
  assert.equal(cards[0].optionId, single.id);
});

test('uncertain capacity is marked cautious', () => {
  const o = option({ meta: { confidence: 'unknown' } });
  assert.equal(buildCards('R1', [o], o.id)[0].cautious, true);
});