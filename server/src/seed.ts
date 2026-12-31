import { and, eq } from 'drizzle-orm';
import { db, closeDb } from './db/client.js';
import { runMigrations } from './db/migrate.js';
import { ports, vessels, shipments, requests, state } from './db/schema.js';
import { PORTS } from '../src/engine/ports.engine.js';
import { getVessels } from '../src/engine/vessels.engine.js';
import { getShipments } from '../src/engine/shipments.engine.js';
import { getRequests } from '../src/engine/requests.engine.js';

export const stateKey = (orgId = 'demo') => `${orgId}:demo`;

export async function seedDemo(orgId = 'demo') {
  const now = Date.now();
  const vesselRows = getVessels(orgId, now);
  const shipmentRows = getShipments(orgId, now);
  const requestRows = getRequests(orgId);
  const value = {
    eventSeq: 0, lastEventId: null, cutoffSailingId: 'S-MAA-1',
    cutoffDone: false, holds: {}, cascadeCount: 0,
  };

  await db.transaction(async tx => {
    for (const port of PORTS) {
      await tx.insert(ports).values(port).onConflictDoUpdate({
        target: ports.code, set: { ...port },
      });
    }
    await tx.delete(vessels).where(and(eq(vessels.orgId, orgId), eq(vessels.seed, true)));
    await tx.delete(shipments).where(and(eq(shipments.orgId, orgId), eq(shipments.seed, true)));
    await tx.delete(requests).where(and(eq(requests.orgId, orgId), eq(requests.seed, true)));
    if (vesselRows.length) await tx.insert(vessels).values(vesselRows);
    if (shipmentRows.length) await tx.insert(shipments).values(shipmentRows);
    if (requestRows.length) await tx.insert(requests).values(requestRows);
    await tx.insert(state).values({ key: stateKey(orgId), value }).onConflictDoUpdate({
      target: state.key, set: { value },
    });
  });
  return { ports: PORTS.length, vessels: vesselRows.length, shipments: shipmentRows.length, requests: requestRows.length };
}

const isMain = !!process.argv[1] && /seed\.(ts|js)$/.test(process.argv[1]);
if (isMain) {
  (async () => {
    try {
      await runMigrations();
      console.log('[seed] completed:', await seedDemo(process.argv[2] || 'demo'));
    } catch (error) {
      console.error('[seed] failed:', (error as Error).message);
      process.exitCode = 1;
    } finally {
      await closeDb();
    }
  })();
}
