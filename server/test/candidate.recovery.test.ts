import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import { generateCandidates } from '../src/engine/recovery/candidates.recovery.js';
import { DAY, NOW, ports, sailing, shipment } from './fixtures.engine.js';

const config = mergeConfig({ features: { hub: false, split: false, charter: false } });
const original = sailing({ id: 'original', departure: NOW, arrival: NOW + 5 * DAY });

test('direct candidates exclude held, full and original sailings', () => {
  const options = generateCandidates(shipment(), {
    originalSailing: original, now: NOW, ports, config,
    sailings: [original, sailing({ id: 'held', status: 'held' }),
      sailing({ id: 'full', bookedTonnes: 60 }), sailing({ id: 'ok' })],
  });
  assert.deepEqual(options.map(o => o.claims[0].sailingId), ['ok']);
  assert.equal(options[0].claims[0].tonnes, 60);
});

test('direct cap is applied after ranking the pool', () => {
  const options = generateCandidates(shipment(), {
    originalSailing: original, now: NOW, ports,
    config: { ...config, maxDirectCandidates: 1 },
    sailings: [sailing({ id: 'expensive', freightPerTonne: 100 }),
      sailing({ id: 'cheap', departure: NOW + 2 * DAY, freightPerTonne: 10 })],
  });
  assert.equal(options.length, 1);
  assert.equal(options[0].claims[0].sailingId, 'cheap');
});

test('hub requires a feasible onward connection', () => {
  const c = mergeConfig({ features: { hub: true, split: false, charter: false }, transshipmentDays: 1 });
  const first = sailing({ id: 'A', to: 'HUB', arrival: NOW + 3 * DAY });
  const early = sailing({ id: 'early', from: 'HUB', departure: NOW + 3 * DAY });
  const onward = sailing({ id: 'B', from: 'HUB', departure: NOW + 4 * DAY, arrival: NOW + 8 * DAY });
  const options = generateCandidates(shipment(), { originalSailing: original, now: NOW, ports,
    config: c, sailings: [first, early, onward] });
  assert.equal(options.length, 1);
  assert.equal(options[0].type, 'via_hub');
  assert.deepEqual(options[0].claims.map(c => c.sailingId), ['A', 'B']);
  assert.equal(generateCandidates(shipment(), { originalSailing: original, now: NOW, ports,
    config: c, sailings: [first, early] }).length, 0);
});

test('split claims conserve cargo and fit each sailing', () => {
  const c = mergeConfig({ features: { hub: false, split: true, charter: false } });
  const options = generateCandidates(shipment(), { originalSailing: original, now: NOW, ports,
    config: c, sailings: [
      sailing({ id: 'A', capacityTonnes: 35 }),
      sailing({ id: 'B', capacityTonnes: 35, departure: NOW + 2 * DAY }),
    ] });
  assert.equal(options.length, 1);
  assert.equal(options[0].type, 'split');
  assert.equal(options[0].claims.reduce((sum, c) => sum + c.tonnes, 0), 60);
  assert.ok(options[0].claims.every(c => c.tonnes <= 35));
});

test('charter provides a capacity-independent fallback when enabled', () => {
  const c = mergeConfig({ features: { hub: false, split: false, charter: true } });
  const options = generateCandidates(shipment(), { originalSailing: original, now: NOW,
    ports, config: c, sailings: [] });
  assert.equal(options.length, 1);
  assert.equal(options[0].type, 'charter');
  assert.deepEqual(options[0].claims, []);
});