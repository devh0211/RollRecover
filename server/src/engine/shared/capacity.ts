import { toMs } from '../shared/cost.js';

export function remainingOf(sailing: any): number {
  return Math.max(0, sailing.capacityTonnes - sailing.bookedTonnes - (sailing.reservedTonnes || 0));
}

export function leg(s: any): any {
  return {
    sailingId: s.id,
    from: s.from,
    to: s.to,
    vessel: s.vessel,
    service: s.service,
    departure: toMs(s.departure),
    arrival: toMs(s.arrival),
  };
}

export function fmtDay(ms: number): string {
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}
