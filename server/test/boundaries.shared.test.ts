import { test } from 'node:test';
import assert from 'node:assert/strict';
import { optionCost, clamp, toMs } from '../src/engine/shared/cost.shared.js';
import { remainingOf } from '../src/engine/shared/capacity.shared.js';
import type { Sailing, ShipmentRow } from '../src/engine/types.engine.js';

const shipment: ShipmentRow = {
  id: 'R1', sailingId: 'S1', origin: 'AAA', destination: 'BBB',
  cargoTonnes: 60, freightPerTonne: 10, storagePerDay: 2,
  demurragePerDay: 3, contractPenaltyPerDay: 5, slaGraceDays: 2,
};

const sailing: Sailing = {
  id: 'S1', vessel: 'V1', from: 'AAA', to: 'BBB',
  departure: '2026-01-02T00:00:00Z', arrival: '2026-01-08T00:00:00Z',
  capacityTonnes: 100, bookedTonnes: 70, reservedTonnes: 20, freightPerTonne: 10,
};

test('arrival within grace does not incur a contract penalty', () => {
  assert.deepEqual(optionCost(shipment, { waitingDays: 2, arrivalDeltaDays: 2 }),
    { cost: 10, slaBreachDays: 0 });
  assert.deepEqual(optionCost(shipment, { extraFreight: 10, arrivalDeltaDays: 3 }),
    { cost: 15, slaBreachDays: 1 });
});

test('reserved cargo consumes space and capacity cannot become negative', () => {
  assert.equal(remainingOf(sailing), 10);
  assert.equal(remainingOf({ ...sailing, reservedTonnes: 50 }), 0);
});

test('time and clamp helpers handle boundary values', () => {
  const iso = '2026-01-02T00:00:00Z';
  assert.equal(toMs(iso), toMs(new Date(iso)));
  assert.equal(clamp(-1, 0, 1), 0);
  assert.equal(clamp(2, 0, 1), 1);
});