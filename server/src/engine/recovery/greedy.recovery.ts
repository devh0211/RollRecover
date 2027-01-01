import type { Sailing } from '../types.engine.js';
import { remainingOf } from '../shared/capacity.shared.js';
import type { Selection, SolverShipment, UnassignedShipment } from './solver.recovery.js';

export interface GreedyResult {
  selections: Selection[];
  unassigned: UnassignedShipment[];
  complete: boolean;
  totalCost: number;
  assignedCount: number;
}

const EPS = 1e-6;

function baselineOf(options: SolverShipment['options']): number {
  const direct = options.filter((o) => o.type === 'next_direct');
  if (direct.length > 0) return Math.min(...direct.map((o) => o.cost));
  if (options.length > 0) return Math.max(...options.map((o) => o.cost));
  return 0;
}

export function greedyRecovery({
  shipments,
  sailings,
}: {
  shipments: SolverShipment[];
  sailings: Sailing[];
}): GreedyResult {
  const capacity = new Map<string, number>();
  for (const s of sailings) capacity.set(s.id, remainingOf(s));
  const used = new Map<string, number>();

  const items = shipments
    .map((s) => ({
      ...s,
      options: [...s.options].sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id)),
    }))
    .sort((a, b) => a.options.length - b.options.length || a.shipmentId.localeCompare(b.shipmentId));

  const selections: Selection[] = [];
  const unassigned: UnassignedShipment[] = [];
  let totalCost = 0;

  for (const item of items) {
    if (item.options.length === 0) {
      unassigned.push({ shipmentId: item.shipmentId, reason: 'no_feasible_option' });
      continue;
    }
    const baseline = baselineOf(item.options);
    const picked = item.options.find((option) => {
      const pending = new Map<string, number>();
      for (const claim of option.claims) {
        const total = (pending.get(claim.sailingId) || 0) + claim.tonnes;
        pending.set(claim.sailingId, total);
        const cap = capacity.get(claim.sailingId) ?? 0;
        if ((used.get(claim.sailingId) || 0) + total > cap + EPS) return false;
      }
      return true;
    });
    if (!picked) {
      unassigned.push({ shipmentId: item.shipmentId, reason: 'capacity_conflict' });
      continue;
    }
    for (const claim of picked.claims) {
      used.set(claim.sailingId, (used.get(claim.sailingId) || 0) + claim.tonnes);
    }
    totalCost += picked.cost;
    selections.push({
      shipmentId: item.shipmentId,
      optionId: picked.id,
      option: picked,
      cost: picked.cost,
      baselineCost: baseline,
      savings: Math.round((baseline - picked.cost) * 100) / 100,
      delayCostPerDay: item.delayCostPerDay ?? 0,
    });
  }

  return {
    selections,
    unassigned,
    complete: unassigned.length === 0,
    totalCost: Math.round(totalCost * 100) / 100,
    assignedCount: selections.length,
  };
}