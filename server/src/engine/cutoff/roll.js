const { clamp, delayCostPerDay } = require('../shared/cost');

const PRIORITY_RANK = { standard: 0, high: 1, critical: 2 };

function loadableCapacity(sailing, originCongestion, config) {
  return Math.max(
    0,
    sailing.capacityTonnes * (1 - config.congestionLoadPenalty * clamp(originCongestion, 0, 1))
  );
}

function detectRolls({ sailing, shipments, ports, previousEventId = null, config }) {
  const origin = ports.find((p) => p.code === sailing.from);
  const originCongestion = origin ? origin.congestion ?? 0.3 : 0.3;

  const loadable = loadableCapacity(sailing, originCongestion, config);
  const confirmed = shipments.reduce((sum, s) => sum + s.cargoTonnes, 0);
  const excess = confirmed - loadable;

  if (excess <= 0) {
    return { rolled: [], loadable, confirmed, excess: 0, rolledTonnes: 0 };
  }

  const byCheapest = (a, b) =>
    delayCostPerDay(a) - delayCostPerDay(b) ||
    PRIORITY_RANK[a.priority || 'standard'] - PRIORITY_RANK[b.priority || 'standard'] ||
    String(a.id).localeCompare(String(b.id));

  const fresh = shipments.filter((s) => s.lastRolledEvent !== previousEventId).sort(byCheapest);
  const repeat = shipments.filter((s) => s.lastRolledEvent === previousEventId).sort(byCheapest);

  const rolled = [];
  let rolledTonnes = 0;

  for (const s of [...fresh, ...repeat]) {
    if (rolledTonnes >= excess) break;
    rolled.push(s);
    rolledTonnes += s.cargoTonnes;
  }

  return { rolled, loadable, confirmed, excess, rolledTonnes };
}

module.exports = { loadableCapacity, detectRolls };