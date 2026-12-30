const DAY = 86_400_000;

export function toMs(v: unknown): number {
  if (typeof v === 'number') return v;
  if (v instanceof Date) return v.getTime();
  return Date.parse(String(v));
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

export function delayCostPerDay(s: any): number {
  return (s.storagePerDay || 0) + (s.demurragePerDay || 0) + (s.contractPenaltyPerDay || 0);
}

export function optionCost(
  shipment: any,
  { extraFreight = 0, waitingDays = 0, arrivalDeltaDays = 0 }: { extraFreight?: number; waitingDays?: number; arrivalDeltaDays?: number } = {}
): { cost: number; slaBreachDays: number } {
  const slaBreachDays = Math.max(0, arrivalDeltaDays - (shipment.slaGraceDays ?? 0));

  const cost =
    extraFreight +
    ((shipment.storagePerDay || 0) + (shipment.demurragePerDay || 0)) * waitingDays +
    (shipment.contractPenaltyPerDay || 0) * slaBreachDays;

  return { cost, slaBreachDays };
}

export { DAY };
