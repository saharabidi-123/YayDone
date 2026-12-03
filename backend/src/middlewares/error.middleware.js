import { HttpError } from '../utils/http-error.js';

/** Route inconnue → 404 au format JSON. */
export function notFound(req, res) {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

/**
 * Gestion centralisée des erreurs : toutes les erreurs lancées dans les routes
 * arrivent ici (Express 5 transmet aussi les erreurs des fonctions async).
 * Express reconnaît ce middleware à ses 4 paramètres.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, details: err.details });
  }

  // JSON mal formé dans le corps de la requête
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Corps de requête JSON invalide' });
  }

  // Violation de contrainte d'unicité PostgreSQL (ex. email déjà utilisé)
  if (err.code === '23505') {
    return res.status(409).json({ message: 'Cette ressource existe déjà' });
  }

  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}
