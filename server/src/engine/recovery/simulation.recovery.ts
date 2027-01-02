import type { EngineConfig, Sailing } from '../types.engine.js';
import { remainingOf } from '../shared/capacity.shared.js';
import type { Selection } from './solver.recovery.js';

export interface SimulationResult {
  samples: number;
  expectedExtraCost: number;
  p90ExtraCost: number;
  disruptionProbability: number;
  fragile: boolean;
  fragilityScore: number;
  assumptions: {
    disruptionProb: number;
    lostCapacityShare: number;
    delayProb: number;
    maxDelayDays: number;
    seed: number;
  };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Seeded Monte Carlo stress test of a selected recovery portfolio.
 * Capacity loss on a sailing bumps cargo (full delay penalty); sailing delays
 * add delay cost per day. Deterministic for a fixed seed.
 */
export function simulateRecovery({
  selections,
  sailings,
  config,
  seed,
}: {
  selections: Array<
    Pick<Selection, 'shipmentId' | 'option' | 'delayCostPerDay'> & { reserved?: boolean }
  >;
  sailings: Sailing[];
  config: EngineConfig;
  seed?: number;
}): SimulationResult {
  const u = config.uncertainty;
  const rng = mulberry32(seed ?? u.seed);
  const samples = Math.max(1, Math.round(u.samples));
  const baseAvail = new Map<string, number>();
  for (const s of sailings) {
    baseAvail.set(s.id, Math.max(0, remainingOf(s)));
  }

  const demand = new Map<string, number>();
  const claimants = new Map<string, number[]>();
  const claimedByReserved = new Map<string, number>();
  selections.forEach((sel, index) => {
    for (const claim of sel.option.claims) {
      demand.set(claim.sailingId, (demand.get(claim.sailingId) || 0) + claim.tonnes);
      const list = claimants.get(claim.sailingId) || [];
      list.push(index);
      claimants.set(claim.sailingId, list);
      if (sel.reserved) {
        claimedByReserved.set(
          claim.sailingId,
          (claimedByReserved.get(claim.sailingId) || 0) + claim.tonnes
        );
      }
    }
  });
  // Cargo from sent plans is already subtracted in reservedTonnes. Add its own
  // reservation back so the same tonnes are not counted both as reserved
  // capacity and as demand in the stress test.
  for (const s of sailings) {
    const addBack = Math.min(s.reservedTonnes || 0, claimedByReserved.get(s.id) || 0);
    if (addBack > 0) baseAvail.set(s.id, Math.max(0, remainingOf(s)) + addBack);
  }
  const sailingIds = [...demand.keys()].sort();

  const extras: number[] = [];
  let anyDisruption = 0;

  for (let sample = 0; sample < samples; sample++) {
    const avail = new Map(baseAvail);
    for (const id of sailingIds) {
      if (rng() < u.disruptionProb) {
        avail.set(id, (avail.get(id) ?? 0) * (1 - u.lostCapacityShare));
      }
    }

    const bumped = new Set<number>();
    for (const id of sailingIds) {
      const need = demand.get(id) || 0;
      if (need > (avail.get(id) ?? 0) + 1e-6) {
        for (const index of claimants.get(id) || []) bumped.add(index);
      }
    }

    const delayDays = new Array<number>(selections.length).fill(0);
    for (const id of sailingIds) {
      if (rng() < u.delayProb) {
        const days = 1 + Math.floor(rng() * Math.max(1, u.maxDelayDays));
        for (const index of claimants.get(id) || []) {
          delayDays[index] = Math.max(delayDays[index], days);
        }
      }
    }

    let extra = 0;
    selections.forEach((sel, index) => {
      const perDay = sel.delayCostPerDay || 0;
      if (bumped.has(index)) extra += perDay * u.maxDelayDays;
      else extra += perDay * delayDays[index];
    });

    if (extra > 0) anyDisruption++;
    extras.push(extra);
  }

  const sorted = [...extras].sort((a, b) => a - b);
  const expected = extras.reduce((s, v) => s + v, 0) / samples;
  const p90 = sorted[Math.min(samples - 1, Math.floor(0.9 * (samples - 1)))];
  const totalPlanCost = selections.reduce((s, sel) => s + sel.option.cost, 0);
  const fragilityScore = totalPlanCost > 0 ? p90 / totalPlanCost : 0;

  return {
    samples,
    expectedExtraCost: round2(expected),
    p90ExtraCost: round2(p90),
    disruptionProbability: Math.round((anyDisruption / samples) * 1000) / 1000,
    fragile: fragilityScore > u.fragileAbove,
    fragilityScore: Math.round(fragilityScore * 1000) / 1000,
    assumptions: {
      disruptionProb: u.disruptionProb,
      lostCapacityShare: u.lostCapacityShare,
      delayProb: u.delayProb,
      maxDelayDays: u.maxDelayDays,
      seed: seed ?? u.seed,
    },
  };
}