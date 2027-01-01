import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PORTS, getVessels, getShipments, getRequests } from '../src/seed/data.seed.js';

const now = Date.parse('2026-01-01T00:00:00Z');

test('seed shipments and requests refer to known sailings', () => {
  const vessels = getVessels('demo', now);
  const ids = new Set(vessels.map(v => v.id));
  assert.equal(ids.size, vessels.length);
  for (const shipment of getShipments('demo', now)) assert.ok(ids.has(shipment.sailingId));
  for (const request of getRequests('demo')) assert.ok(ids.has(request.sailingId));
});

test('seed sailings use known ports and chronological dates', () => {
  const ports = new Set(PORTS.map(p => p.code));
  for (const sailing of getVessels('demo', now)) {
    assert.ok(ports.has(sailing.from));
    assert.ok(ports.has(sailing.to));
    assert.ok(new Date(sailing.arrival).getTime() > new Date(sailing.departure).getTime());
  }
});