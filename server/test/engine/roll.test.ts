import { test } from 'node:test';
import assert from 'node:assert/strict';

import { detectRolls, loadableCapacity } from '../../src/engine/cutoff/roll.cutoff.js';
import { mergeConfig } from '../../src/engine/config/engine.config.js';

const config = mergeConfig({});
const ports = [{ code: 'SHA', congestion: 0.5 }];
const sailing = { id: 'S-MAA-1', from: 'SHA', capacityTonnes: 1800 };

const ship = (id: string, tonnes: number, cost: number, extra: any = {}) => ({
  id,
  cargoTonnes: tonnes,
  priority: 'standard',
  lastRolledEvent: null,
  storagePerDay: cost,
  demurragePerDay: 0,
  contractPenaltyPerDay: 0,
  ...extra,
});

test('loadable capacity uses origin congestion', () => {
  assert.equal(loadableCapacity(sailing, 0.5, config), 1485);
});

test('nothing is rolled when cargo fits', () => {
  const out = detectRolls({ sailing, shipments: [ship('A', 500, 100)], ports, config });
  assert.equal(out.rolled.length, 0);
  assert.equal(out.excess, 0);
});

test('cheapest shipment is rolled first', () => {
  const out = detectRolls({
    sailing,
    shipments: [ship('A', 900, 100), ship('B', 900, 50)],
    ports,
    config,
  });
  assert.deepEqual(out.rolled.map((s: any) => s.id), ['B']);
  assert.ok(out.rolledTonnes >= out.excess);
});

test('same cost: lower priority rank is rolled first', () => {
  const out = detectRolls({
    sailing,
    ports,
    config,
    shipments: [
      ship('A', 900, 100, { priority: 'critical' }),
      ship('B', 900, 100, { priority: 'standard' }),
    ],
  });
  assert.equal(out.rolled[0].id, 'B');
});

test('a repeat roll is moved to the end of the order', () => {
  const out = detectRolls({
    sailing,
    ports,
    config,
    previousEventId: 'evt-1',
    shipments: [
      ship('A', 900, 10, { lastRolledEvent: 'evt-1' }),
      ship('B', 900, 50),
    ],
  });
  assert.equal(out.rolled[0].id, 'B');
});