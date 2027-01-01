import test from 'node:test';
import assert from 'node:assert/strict';
import { detectRolls, loadableCapacity } from '../src/engine/rules/roll.rules.js';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import { ports, sailing, shipment } from './fixtures.engine.js';

const config = mergeConfig({ congestionLoadPenalty: 0.2 });

test('congestion reduces loadable capacity within bounds', () => {
  assert.equal(loadableCapacity(sailing(), 0.5, config), 90);
  assert.equal(loadableCapacity(sailing(), 2, config), 80);
});

test('cargo within capacity does not roll', () => {
  const result = detectRolls({ sailing: sailing(), shipments: [shipment()], ports, config });
  assert.equal(result.excess, 0);
  assert.deepEqual(result.rolled, []);
});

test('overload rolls fresh cargo before previously rolled cargo', () => {
  const rows = [
    shipment({ id: 'repeat', cargoTonnes: 30, lastRolledEvent: 'event', storagePerDay: 0, demurragePerDay: 0, contractPenaltyPerDay: 0 }),
    shipment({ id: 'fresh', cargoTonnes: 80 }),
  ];
  const result = detectRolls({ sailing: sailing(), shipments: rows, ports, previousEventId: 'event', config });
  assert.equal(result.excess, 10);
  assert.deepEqual(result.rolled.map(s => s.id), ['fresh']);
  assert.equal(result.rolledTonnes, 80);
});