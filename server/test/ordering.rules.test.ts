import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectRolls } from '../src/engine/rules/roll.rules.js';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import type { ShipmentRow } from '../src/engine/types.engine.js';

const config = mergeConfig({ congestionLoadPenalty: 0.2 });
const ports = [{ code: 'AAA', name: 'Origin', congestion: 0 }];
const sailing = { id: 'S1', from: 'AAA', capacityTonnes: 100 };

function shipment(id: string, cargoTonnes: number): ShipmentRow {
  return {
    id, sailingId: 'S1', origin: 'AAA', destination: 'BBB',
    cargoTonnes, freightPerTonne: 10, storagePerDay: 1,
    demurragePerDay: 0, contractPenaltyPerDay: 0,
    priority: 'standard', lastRolledEvent: null,
  };
}

test('equal-cost cargo has a stable ID tie-breaker', () => {
  const result = detectRolls({ sailing, ports, config,
    shipments: [shipment('B', 60), shipment('A', 60)] });
  assert.equal(result.excess, 20);
  assert.deepEqual(result.rolled.map(s => s.id), ['A']);
});

test('missing origin uses the default congestion', () => {
  const result = detectRolls({ sailing, ports: [], config, shipments: [shipment('A', 80)] });
  assert.equal(result.loadable, 94);
  assert.equal(result.rolled.length, 0);
});