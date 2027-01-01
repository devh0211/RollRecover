import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import { greedyRecovery } from '../src/engine/recovery/greedy.recovery.js';
import { optimiseRecovery } from '../src/engine/recovery/solver.recovery.js';
import { option, sailing } from './fixtures.engine.js';

const sailings = [sailing({ id: 'A', capacityTonnes: 60 }), sailing({ id: 'B', capacityTonnes: 60 })];

const pick = (id: string, sailingId: string, cost: number) =>
  option({ id, cost, claims: [{ sailingId, tonnes: 60 }] });

test('exact solver improves cost without exceeding shared capacity', () => {
  const shipments = [
    { shipmentId: '1', options: [pick('1A', 'A', 1), pick('1B', 'B', 2)] },
    { shipmentId: '2', options: [pick('2A', 'A', 1), pick('2B', 'B', 100)] },
  ];

  const greedy = greedyRecovery({ shipments, sailings });
  const exact = optimiseRecovery({ shipments, sailings, config: mergeConfig({ solverTimeLimitSec: 30 }) });
  
  assert.equal(greedy.totalCost, 101);
  assert.equal(exact.totalCost, 3);
  assert.equal(exact.selections.length, 2);
  assert.equal(exact.optimal, true);
});

test('unavailable options are reported without overbooking', () => {
  const result = optimiseRecovery({ sailings: [sailings[0]], config: mergeConfig(),
    shipments: [
      { shipmentId: '1', options: [pick('1A', 'A', 1)] },
      { shipmentId: '2', options: [pick('2A', 'A', 1)] },
      { shipmentId: '3', options: [] },
    ] });
    
  assert.equal(result.selections.length, 1);
  assert.ok(result.unassigned.some(u => u.shipmentId === '3' && u.reason === 'no_feasible_option'));
  assert.ok(result.unassigned.some(u => u.reason === 'capacity_conflict'));
});