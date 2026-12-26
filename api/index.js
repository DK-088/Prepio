import { createApp } from '../apps/api/dist/app.js';
import { connectDatabase, getDatabaseState } from '../apps/api/dist/config/db.js';
import { getEnv } from '../apps/api/dist/config/env.js';

let app = null;
let connectPromise = null;

async function ensureInitialized() {
  const env = getEnv();

  if (getDatabaseState() !== 'connected') {
    if (!connectPromise) {
      connectPromise = connectDatabase(env.MONGODB_URI).catch((err) => {
        connectPromise = null;
        throw err;
      });
    }
    await connectPromise;
  }

  if (!app) {
    app = createApp(env);
  }

  return app;
}

export default async function handler(req, res) {
  const expressApp = await ensureInitialized();
  return expressApp(req, res);
}
