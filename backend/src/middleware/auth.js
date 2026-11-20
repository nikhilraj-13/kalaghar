import { bad } from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';

export function requireAuth(role = 'any') {
  return function authMiddleware(req, _res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return next(bad('Authentication required.', 401));
    }
    const token = header.slice(7).trim();
    if (!token) {
      return next(bad('Authentication required.', 401));
    }

    try {
      const payload = verifyToken(token);
      if (!payload || !payload.id || !payload.role) {
        return next(bad('Invalid token.', 401));
      }
      if (role !== 'any' && payload.role !== role) {
        return next(
          bad('You do not have permission to access this resource.', 403)
        );
      }
      req.user = {
        id: String(payload.id),
        name: String(payload.name || ''),
        role: String(payload.role),
      };
      return next();
    } catch {
      return next(bad('Session expired or invalid. Please log in again.', 401));
    }
  };
}
