import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI environment variable is not set.');
  }
  await mongoose.connect(env.mongoUri);
  return mongoose.connection;
}
