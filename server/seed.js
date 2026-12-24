require('dotenv').config();
const { connectDB, disconnectDB } = require('./db/db');

const portModel = require('./models/ports.model');
const vesselModel = require('./models/vessels.model');

const { ports } = require('./engine/ports.engine');
const { getVessels } = require('./engine/vessels.engine');

async function seedDemo(orgId = 'demo') {
  const vessels = getVessels(orgId);

  await portModel.deleteMany({});
  await vesselModel.deleteMany({ orgId });

  await portModel.insertMany(ports);
  await vesselModel.insertMany(vessels);

  return {
    ports: ports.length,
    vessels: vessels.length,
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
