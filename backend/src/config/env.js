export const env = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
};

export function validateEnv() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI environment variable is not set.');
  }
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is not set.');
  }
}
