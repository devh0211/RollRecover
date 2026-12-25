require('dotenv').config();

const { connectDB, disconnectDB } = require('./db/db');

const portModel = require('./models/ports.model');
const vesselModel = require('./models/vessels.model');
const shipmentModel = require('./models/shipments.model');
const requestModel = require('./models/requests.model');

const { PORTS } = require('./engine/ports.engine');
const { getVessels } = require('./engine/vessels.engine');
const { getShipments } = require('./engine/shipments.engine');
const { getRequests } = require('./engine/requests.engine');

async function seedDemo(orgId = 'demo') {
  const now = Date.now();

  const vessels = getVessels(orgId, now);
  const shipments = getShipments(orgId, now);
  const requests = getRequests(orgId);

  await portModel.deleteMany({});
  await vesselModel.deleteMany({ orgId });
  await shipmentModel.deleteMany({ orgId, seed: true });
  await requestModel.deleteMany({ orgId, seed: true });

  await portModel.insertMany(PORTS);
  await vesselModel.insertMany(vessels);
  await shipmentModel.insertMany(shipments);
  await requestModel.insertMany(requests);

  return {
    ports: PORTS.length,
    vessels: vessels.length,
    shipments: shipments.length,
    requests: requests.length,
  };
}

module.exports = { seedDemo };

if (require.main === module) {
  async function run() {
    try {
      await connectDB();

      const result = await seedDemo();

      console.log('[seed] completed:', result);
    } catch (error) {
      console.error('[seed] failed:', error.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  }

  run();
}