import { verifyToken } from '../services/auth.service.js';
import { HttpError } from '../utils/http-error.js';

/**
 * Protège une route : exige l'en-tête "Authorization: Bearer <token>".
 * Si le jeton est valide, l'utilisateur connecté est disponible dans req.user.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentification requise');
  }

  const payload = verifyToken(token);
  req.user = { id: Number(payload.sub), name: payload.name, email: payload.email };
  next();
}
