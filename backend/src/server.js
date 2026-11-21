import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';

async function start() {
  validateEnv();
  await connectDB();
  console.log('Connected to MongoDB');

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Kalaghar API listening on http://0.0.0.0:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
