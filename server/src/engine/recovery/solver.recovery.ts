import type { Sailing } from '../types.engine.js';
import type { EngineConfig, Option } from '../types.engine.js';
import { remainingOf } from '../shared/capacity.shared.js';
import { greedyRecovery } from './greedy.recovery.js';

export interface SolverShipment {
  shipmentId: string;
  options: Option[];
  delayCostPerDay?: number;
}

export interface Selection {
  shipmentId: string;
  optionId: string;
  option: Option;
  cost: number;
  baselineCost: number;
  savings: number;
  delayCostPerDay: number;
}

export type UnassignedReason =
  | 'no_feasible_option'
  | 'capacity_conflict'
  | 'time_limit'
  | 'node_limit';

export interface UnassignedShipment {
  shipmentId: string;
  reason: UnassignedReason;
}

export interface OptimisationResult {
  selections: Selection[];
  unassigned: UnassignedShipment[];
  complete: boolean;
  totalCost: number;
  baselineCost: number;
  savings: number;
  nodes: number;
  optimal: boolean;
  elapsedMs: number;
}

const EPS = 1e-6;

function baselineOf(options: Option[]): number {
  const direct = options.filter((o) => o.type === 'next_direct');
  if (direct.length > 0) return Math.min(...direct.map((o) => o.cost));
  if (options.length > 0) return Math.max(...options.map((o) => o.cost));
  return 0;
}

/**
 * Exact portfolio optimiser: assign as many rolled shipments as possible, then
 * minimise total cost, while sharing sailing capacity between shipments.
 *
 * The objective is lexicographic: (assigned count max, total cost min). Costs
 * therefore never trade against leaving cargo unassigned, even when a plan is
 * more expensive than the shipment's baseline. Branch-and-bound over shipments
 * ordered by option count, with suffix lower bounds, deterministic tie-breaking
 * by option id, and both a node budget and a time limit. The incumbent is
 * seeded with the greedy feasible portfolio, then improved by branch-and-bound.
 */
export function optimiseRecovery({
  shipments,
  sailings,
  config,
}: {
  shipments: SolverShipment[];
  sailings: Sailing[];
  config: EngineConfig;
}): OptimisationResult {
  const started = performance.now();
  const capacity = new Map<string, number>();
  for (const s of sailings) capacity.set(s.id, remainingOf(s));

  const unassigned: UnassignedShipment[] = [];
  const items = shipments
    .filter((s) => {
      if (s.options.length > 0) return true;
      unassigned.push({ shipmentId: s.shipmentId, reason: 'no_feasible_option' });
      return false;
    })
    .map((s) => ({
      ...s,
      options: [...s.options].sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id)),
    }))
    .sort((a, b) => a.options.length - b.options.length || a.shipmentId.localeCompare(b.shipmentId));

  const baseline = items.map((item) => baselineOf(item.options));
  const baselineCost = baseline.reduce((sum, v) => sum + v, 0);

  const minCost = items.map((item) => Math.min(...item.options.map((o) => o.cost)));
  const suffixMin = new Array<number>(items.length + 1).fill(0);
  for (let i = items.length - 1; i >= 0; i--) suffixMin[i] = suffixMin[i + 1] + minCost[i];

  const used = new Map<string, number>();
  const choice = new Array<Option | null>(items.length).fill(null);
  // Start from a feasible greedy portfolio so the solver always returns a
  // useful plan even when a guard stops the search before the first leaf.
  const greedy = greedyRecovery({ shipments: items, sailings });
  const greedyOptionByShipment = new Map(
    greedy.selections.map((selection) => [selection.shipmentId, selection.option])
  );
  let bestChoice: Array<Option | null> = items.map(
    (item) => greedyOptionByShipment.get(item.shipmentId) ?? null
  );
  let bestAssigned = greedy.selections.length;
  let bestCost = greedy.selections.reduce((sum, selection) => sum + selection.cost, 0);
  let nodes = 0;
  let stopReason: 'time_limit' | 'node_limit' | null = null;
  const deadline = started + config.solverTimeLimitSec * 1000;
  const nodeLimit = Math.max(1, Math.floor(config.solverNodeLimit));

  const fits = (option: Option): boolean => {
    // Check combined claims per sailing in case an option claims one sailing twice.
    const pending = new Map<string, number>();
    for (const claim of option.claims) {
      const total = (pending.get(claim.sailingId) || 0) + claim.tonnes;
      pending.set(claim.sailingId, total);
      const cap = capacity.get(claim.sailingId) ?? 0;
      if ((used.get(claim.sailingId) || 0) + total > cap + EPS) return false;
    }
    return true;
  };

  const apply = (option: Option, sign: 1 | -1) => {
    for (const claim of option.claims) {
      used.set(claim.sailingId, (used.get(claim.sailingId) || 0) + sign * claim.tonnes);
    }
  };

  const dfs = (index: number, assigned: number, cost: number) => {
    if (stopReason) return;
    nodes++;
    if (nodes > nodeLimit) {
      stopReason = 'node_limit';
      return;
    }
    if ((nodes & 511) === 0 && performance.now() > deadline) {
      stopReason = 'time_limit';
      return;
    }
    if (index === items.length) {
      if (assigned > bestAssigned || (assigned === bestAssigned && cost < bestCost - 1e-9)) {
        bestAssigned = assigned;
        bestCost = cost;
        bestChoice = [...choice];
      }
      return;
    }

    const remaining = items.length - index;
    const maxAssigned = assigned + remaining;
    if (maxAssigned < bestAssigned) return;
    // To match the incumbent's assigned count, every remaining shipment must be
    // assigned. Then the suffix lower bound on cost is valid.
    if (maxAssigned === bestAssigned && cost + suffixMin[index] >= bestCost - 1e-9) return;

    for (const option of items[index].options) {
      if (!fits(option)) continue;
      apply(option, 1);
      choice[index] = option;
      dfs(index + 1, assigned + 1, cost + option.cost);
      apply(option, -1);
      if (stopReason) {
        choice[index] = null;
        return;
      }
    }

    // Leaving a shipment unassigned adds no cost and no capacity claim. It is
    // explored last, and the lexicographic bound ensures it is only kept when
    // no plan with more assigned shipments exists.
    choice[index] = null;
    dfs(index + 1, assigned, cost);
    choice[index] = null;
  };

  dfs(0, 0, 0);

  const selections: Selection[] = [];
  let totalCost = 0;
  items.forEach((item, i) => {
    const option = bestChoice[i];
    if (!option) {
      unassigned.push({
        shipmentId: item.shipmentId,
        reason: stopReason ?? 'capacity_conflict',
      });
      return;
    }
    totalCost += option.cost;
    selections.push({
      shipmentId: item.shipmentId,
      optionId: option.id,
      option,
      cost: option.cost,
      baselineCost: baseline[i],
      savings: Math.round((baseline[i] - option.cost) * 100) / 100,
      delayCostPerDay: item.delayCostPerDay ?? 0,
    });
  });

  const complete = unassigned.length === 0 && bestAssigned === items.length;

  return {
    selections,
    unassigned,
    complete,
    totalCost: Math.round(totalCost * 100) / 100,
    baselineCost: Math.round(baselineCost * 100) / 100,
    savings: Math.round((baselineCost - totalCost) * 100) / 100,
    nodes,
    optimal: !stopReason && complete,
    elapsedMs: Math.round((performance.now() - started) * 100) / 100,
  };
}