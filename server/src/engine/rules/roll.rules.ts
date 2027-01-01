import type { EngineConfig, Port, RollDetection, Sailing, ShipmentRow } from '../types.engine.js';
import { clamp, delayCostPerDay } from '../shared/cost.shared.js';

const PRIORITY_RANK: Record<string, number> = { standard: 0, high: 1, critical: 2 };

export function loadableCapacity(
  sailing: Pick<Sailing, 'capacityTonnes'>,
  originCongestion: number,
  config: Pick<EngineConfig, 'congestionLoadPenalty'>
): number {
  return Math.max(
    0,
    sailing.capacityTonnes * (1 - config.congestionLoadPenalty * clamp(originCongestion, 0, 1))
  );
}

export function detectRolls({
  sailing,
  shipments,
  ports,
  previousEventId = null,
  config,
}: {
  sailing: Pick<Sailing, 'id' | 'from' | 'capacityTonnes'>;
  shipments: ShipmentRow[];
  ports: Port[];
  previousEventId?: string | null;
  config: Pick<EngineConfig, 'congestionLoadPenalty'>;
}): RollDetection {
  const origin = ports.find((p) => p.code === sailing.from);
  const originCongestion = origin ? origin.congestion ?? 0.3 : 0.3;

  const loadable = loadableCapacity(sailing, originCongestion, config);
  const confirmed = shipments.reduce((sum, s) => sum + s.cargoTonnes, 0);
  const excess = confirmed - loadable;

  if (excess <= 0) {
    return { rolled: [], loadable, confirmed, excess: 0, rolledTonnes: 0 };
  }

  const byCheapest = (a: ShipmentRow, b: ShipmentRow) =>
    delayCostPerDay(a) - delayCostPerDay(b) ||
    (PRIORITY_RANK[a.priority || 'standard'] ?? 0) - (PRIORITY_RANK[b.priority || 'standard'] ?? 0) ||
    String(a.id).localeCompare(String(b.id));

  const fresh = shipments.filter((s) => s.lastRolledEvent !== previousEventId).sort(byCheapest);
  const repeat = shipments.filter((s) => s.lastRolledEvent === previousEventId).sort(byCheapest);

  const rolled: ShipmentRow[] = [];
  let rolledTonnes = 0;

  for (const s of [...fresh, ...repeat]) {
    if (rolledTonnes >= excess) break;
    rolled.push(s);
    rolledTonnes += s.cargoTonnes;
  }

  return { rolled, loadable, confirmed, excess, rolledTonnes };
}