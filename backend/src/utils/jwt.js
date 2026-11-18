import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signToken(user) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is not set.');
  }
  return jwt.sign(
    {
      id: user._id.toString(),
      name: user.name,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: '30d' }
  );
}

export function verifyToken(token) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is not set.');
  }
  return jwt.verify(token, env.jwtSecret);
}
