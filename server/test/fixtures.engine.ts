import type { Option, Port, Sailing, ShipmentRow } from '../src/engine/types.engine.js';

export const NOW = Date.parse('2026-01-01T00:00:00Z');
export const DAY = 86_400_000;

export const ports: Port[] = [
  { code: 'AAA', name: 'Origin', congestion: 0 },
  { code: 'HUB', name: 'Hub', congestion: 0 },
  { code: 'BBB', name: 'Destination', congestion: 0 },
];

export function sailing(overrides: Partial<Sailing> = {}): Sailing {
  return {
    id: 'S1', vessel: 'V1', from: 'AAA', to: 'BBB',
    departure: NOW + DAY, arrival: NOW + 6 * DAY,
    capacityTonnes: 100, bookedTonnes: 0, freightPerTonne: 10, ...overrides,
  };
}

export function shipment(overrides: Partial<ShipmentRow> = {}): ShipmentRow {
  return {
    id: 'R1', sailingId: 'original', origin: 'AAA', destination: 'BBB',
    cargoTonnes: 60, freightPerTonne: 10, storagePerDay: 2,
    demurragePerDay: 3, contractPenaltyPerDay: 5, slaGraceDays: 1, ...overrides,
  };
}

export function option(overrides: Partial<Option> = {}): Option {
  return {
    id: 'O1', shipmentId: 'R1', type: 'next_direct', label: 'Direct',
    detail: '', departure: new Date(NOW + DAY).toISOString(),
    arrival: new Date(NOW + 6 * DAY).toISOString(),
    extraFreight: 0, waitingDays: 0, arrivalDeltaDays: 0,
    slaBreachDays: 0, cost: 10, claims: [{ sailingId: 'S1', tonnes: 60 }],
    legs: [], ...overrides,
  };
}