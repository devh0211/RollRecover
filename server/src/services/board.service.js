const portModel = require('../models/ports.model');
const vesselModel = require('../models/vessels.model');
const shipmentModel = require('../models/shipments.model');
const requestModel = require('../models/requests.model');
const stateModel = require('../models/state.model');

const { seedDemo, stateKey } = require('../seed');

async function fetchBoard(orgId = 'demo') {
  const [ports, vessels, shipments, requests, stateDoc] =
    await Promise.all([
      portModel.find()
        .sort({ name: 1 })
        .lean(),

      vesselModel.find({ orgId })
        .sort({ departure: 1 })
        .lean(),

      shipmentModel.find({ orgId })
        .sort({ sailingId: 1, id: 1 })
        .lean(),

      requestModel.find({ orgId, status: 'pending' })
        .sort({ createdAt: -1 })
        .lean(),

      stateModel.findOne({ key: stateKey(orgId) })
        .lean(),
    ]);

  const vesselMap = Object.fromEntries(
    vessels.map(vessel => [vessel.id, vessel])
  );

  const boardVessels = vessels.map(vessel => {
    const capacity = vessel.capacityTonnes ?? 0;
    const booked = vessel.bookedTonnes ?? 0;
    const reserved = vessel.reservedTonnes ?? 0;

    const freeTonnes = Math.max(
      0,
      capacity - booked - reserved
    );

    const utilizationPct = capacity > 0
      ? Math.round(((booked + reserved) / capacity) * 100)
      : 0;

    return {
      ...vessel,
      freeTonnes,
      utilizationPct,
    };
  });

  const boardShipments = shipments.map(shipment => {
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

    ports,
    vessels: boardVessels,
    shipments: boardShipments,
    requests,
    state: stateDoc?.value ?? null,
  };
}

async function resetDemo() {
  const orgId = 'demo';

  await seedDemo(orgId);

  return fetchBoard(orgId);
}

module.exports = { fetchBoard, resetDemo };