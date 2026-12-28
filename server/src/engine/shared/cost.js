const DAY = 86_400_000;

function toMs(v) {
  if (typeof v === 'number') return v;
  if (v instanceof Date) return v.getTime();
  return Date.parse(v);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function delayCostPerDay(s) {
  return (s.storagePerDay || 0) + (s.demurragePerDay || 0) + (s.contractPenaltyPerDay || 0);
}

function optionCost(shipment, { extraFreight = 0, waitingDays = 0, arrivalDeltaDays = 0 } = {}) {
  const slaBreachDays = Math.max(0, arrivalDeltaDays - (shipment.slaGraceDays ?? 0));

  const cost =
    extraFreight +
    ((shipment.storagePerDay || 0) + (shipment.demurragePerDay || 0)) * waitingDays +
    (shipment.contractPenaltyPerDay || 0) * slaBreachDays;

  return { cost, slaBreachDays };
}

module.exports = { DAY, toMs, round2, clamp, delayCostPerDay, optionCost };