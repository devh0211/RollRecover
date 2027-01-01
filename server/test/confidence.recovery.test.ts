import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCandidates } from '../src/engine/recovery/candidates.recovery.js';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import type { Sailing, ShipmentRow } from '../src/engine/types.engine.js';

const now = Date.parse('2026-01-01T00:00:00Z');
const day = 86_400_000;

const original: Sailing = {
  id: 'original', vessel: 'Original', from: 'AAA', to: 'BBB',
  departure: now, arrival: now + 5 * day, capacityTonnes: 100,
  bookedTonnes: 0, freightPerTonne: 10,
};

const shipment: ShipmentRow = {
  id: 'R1', sailingId: 'original', origin: 'AAA', destination: 'BBB',
  cargoTonnes: 60, freightPerTonne: 10, storagePerDay: 2,
  demurragePerDay: 3, contractPenaltyPerDay: 5, slaGraceDays: 1,
};

test('stale estimated capacity is labelled and adds a cost uplift', () => {
  const config = mergeConfig({
    features: { hub: false, split: false, charter: false },
    capacityConfidence: { estimatedPenalty: 0.1, unknownPenalty: 0.2, stalePenalty: 0.05, staleAfterDays: 7 },
  });

  const next: Sailing = {
    ...original, id: 'next', vessel: 'Next', departure: now + day,
    arrival: now + 6 * day, freightPerTonne: 15,
    capacityConfidence: { status: 'estimated', confirmedOn: now - 8 * day },
  };

  const options = generateCandidates(shipment, {
    originalSailing: original, sailings: [next], ports: [], config, now,
  });

  assert.equal(options.length, 1);
  assert.equal(options[0].meta?.confidence, 'stale');
  assert.ok((options[0].riskUplift ?? 0) > 0);
});

test('a sailing without enough free space is excluded', () => {
  const config = mergeConfig({ features: { hub: false, split: false, charter: false } });
  const full = { ...original, id: 'full', departure: now + day, bookedTonnes: 50 };
  assert.deepEqual(generateCandidates(shipment, {
    originalSailing: original, sailings: [full], ports: [], config, now,
  }), []);
});