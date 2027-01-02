import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig } from '../src/engine/config/engine.config.js';
import { simulateRecovery } from '../src/engine/recovery/simulation.recovery.js';
import { option, sailing } from './fixtures.engine.js';

const selections = [{ shipmentId: 'R1', option: option(), delayCostPerDay: 10 }];
test('fixed seeds reproduce results', () => {
  const config = mergeConfig({ uncertainty: { samples: 100 } });
  const input = { selections, sailings: [sailing()], config, seed: 123 };
  assert.deepEqual(simulateRecovery(input), simulateRecovery(input));
});
test('no disruption or delay produces zero extra cost', () => {
  const config = mergeConfig({ uncertainty: { samples: 10, disruptionProb: 0, delayProb: 0 } });
  const result = simulateRecovery({ selections, sailings: [sailing()], config });
  assert.equal(result.expectedExtraCost, 0);
  assert.equal(result.p90ExtraCost, 0);
  assert.equal(result.disruptionProbability, 0);
});
test('fully lost capacity charges the delay penalty', () => {
  const config = mergeConfig({ uncertainty: {
    samples: 10, disruptionProb: 1, lostCapacityShare: 1, delayProb: 0, maxDelayDays: 3,
  } });
  const result = simulateRecovery({ selections, sailings: [sailing()], config });
  assert.equal(result.expectedExtraCost, 30);
  assert.equal(result.disruptionProbability, 1);
});