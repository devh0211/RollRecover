import { db } from '../db/client.js';
import { ports, vessels, shipments, requests, state } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { seedDemo, stateKey } from '../db/seed.js';

export async function fetchBoard(orgId = 'demo'): Promise<any> {
  const [portsRows, vesselRows, shipmentRows, requestRows, stateRows] = await Promise.all([
    db.select().from(ports).orderBy(ports.name),
    db.select().from(vessels).where(eq(vessels.orgId, orgId)).orderBy(vessels.departure),
    db.select().from(shipments).where(eq(shipments.orgId, orgId)).orderBy(shipments.sailingId, shipments.id),
    db.select().from(requests).where(eq(requests.orgId, orgId)),
    db.select().from(state).where(eq(state.key, stateKey(orgId))),
  ]);

  const pendingRequests = requestRows.filter((r: any) => r.status === 'pending');

  const vesselMap = Object.fromEntries(vesselRows.map((v: any) => [v.id, v]));

  const boardVessels = vesselRows.map((vessel: any) => {
    const capacity = vessel.capacityTonnes ?? 0;
    const booked = vessel.bookedTonnes ?? 0;
    const reserved = vessel.reservedTonnes ?? 0;

    const freeTonnes = Math.max(0, capacity - booked - reserved);

    const utilizationPct = capacity > 0 ? Math.round(((booked + reserved) / capacity) * 100) : 0;

    return { ...vessel, freeTonnes, utilizationPct };
  });

  const boardShipments = shipmentRows.map((shipment: any) => {
    const vessel = vesselMap[shipment.sailingId];

    const delayCostPerDay =
      (shipment.storagePerDay ?? 0) +
      (shipment.demurragePerDay ?? 0) +
      (shipment.contractPenaltyPerDay ?? 0);

    return {
      ...shipment,
      delayCostPerDay,
      sailing: vessel
        ? {
            id: vessel.id,
            vessel: vessel.vessel,
            from: vessel.from,
            to: vessel.to,
            departure: vessel.departure,
            arrival: vessel.arrival,
          }
        : null,
    };
  });

  return {
    now: Date.now(),
    org: {
      orgId,
      name: orgId === 'demo' ? 'Demo organisation' : orgId,
    },
    ports: portsRows,
    vessels: boardVessels,
    shipments: boardShipments,
    requests: pendingRequests,
    state: stateRows[0]?.value ?? null,
  };
}

export async function resetDemo(orgId = 'demo'): Promise<any> {
  await seedDemo(orgId);
  return fetchBoard(orgId);
}