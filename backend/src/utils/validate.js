// Petites fonctions de validation des données reçues (req.body).
// Chaque fonction renvoie un message d'erreur, ou null si la valeur est valide.
import { HttpError } from './http-error.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const rules = {
  required: (label) => (v) =>
    v === undefined || v === null || String(v).trim() === '' ? `${label} est obligatoire` : null,
  minLength: (label, min) => (v) =>
    v != null && String(v).trim().length < min ? `${label} doit contenir au moins ${min} caractères` : null,
  maxLength: (label, max) => (v) =>
    v != null && String(v).length > max ? `${label} ne doit pas dépasser ${max} caractères` : null,
  email: (label) => (v) => (v != null && !EMAIL_REGEX.test(String(v)) ? `${label} n'est pas un email valide` : null),
  oneOf: (label, values) => (v) =>
    v != null && !values.includes(v) ? `${label} doit valoir : ${values.join(', ')}` : null,
  date: (label) => (v) =>
    v != null && v !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? `${label} doit être au format AAAA-MM-JJ` : null,
};

/**
 * Applique un schéma { champ: [règles] } à un objet.
 * Lance une HttpError 400 contenant la liste des erreurs si au moins une règle échoue.
 */
export function validate(data, schema) {
  const errors = [];
  for (const [field, fieldRules] of Object.entries(schema)) {
    for (const rule of fieldRules) {
      const error = rule(data?.[field]);
      if (error) {
        errors.push(error);
        break; // une seule erreur par champ
      }
    }
  }
  if (errors.length) throw new HttpError(400, 'Données invalides', errors);
}
