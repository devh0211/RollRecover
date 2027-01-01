import type { Sailing } from '../types.engine.js';
import { toMs } from './cost.shared.js';

export function remainingOf(sailing: Sailing): number {
  return Math.max(
    0,
    (sailing.capacityTonnes || 0) - (sailing.bookedTonnes || 0) - (sailing.reservedTonnes || 0)
  );
}

export function legOf(s: Sailing) {
  return {
    sailingId: s.id,
    from: s.from,
    to: s.to,
    vessel: s.vessel,
    service: s.service ?? null,
    departure: new Date(toMs(s.departure)).toISOString(),
    arrival: new Date(toMs(s.arrival)).toISOString(),
  };
}

export function fmtDay(ms: number): string {
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}