import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeConfig, remainingOf, generateCandidates, optimiseRecovery, simulateRecovery, buildCards } from '../src/engine/index.js';
import { sailing } from './fixtures.engine.js';

test('public engine entry exports expected functions', () => {
  for (const fn of [mergeConfig, generateCandidates, optimiseRecovery, simulateRecovery, buildCards]) {
    assert.equal(typeof fn, 'function');
  }
  assert.equal(remainingOf(sailing()), 100);
});