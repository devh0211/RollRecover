import { env } from './src/config/env.js';
import { createApp } from './src/app.js';
import { runMigrations } from './src/db/migrate.js';
import { closeDb } from './src/db/client.js';

async function start() {
  await runMigrations();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log('Server is running at', env.PORT);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => void shutdown());
  process.on('SIGINT', () => void shutdown());
}

start().catch((error) => {
  console.error('Server startup failed:', error?.message || error);
  process.exitCode = 1;
});