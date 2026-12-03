// Petites fonctions de validation des données reçues (req.body, req.query, req.params).
// Chaque règle renvoie un message d'erreur, ou null si la valeur est valide.
// Les règles (sauf "required") ignorent les valeurs absentes : un champ facultatif vide est accepté.
import { HttpError } from './http-error.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

const isEmpty = (v) => v === undefined || v === null || v === '';

/** Vrai si la chaîne "AAAA-MM-JJ" correspond à une date réelle (refuse 2026-02-31). */
function isRealDate(value) {
  if (!DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const rules = {
  required: (label) => (v) => (isEmpty(v) || String(v).trim() === '' ? `${label} est obligatoire` : null),
  minLength: (label, min) => (v) =>
    !isEmpty(v) && String(v).trim().length < min ? `${label} doit contenir au moins ${min} caractères` : null,
  maxLength: (label, max) => (v) =>
    !isEmpty(v) && String(v).length > max ? `${label} ne doit pas dépasser ${max} caractères` : null,
  email: (label) => (v) => (!isEmpty(v) && !EMAIL_REGEX.test(String(v)) ? `${label} n'est pas un email valide` : null),
  oneOf: (label, values) => (v) =>
    !isEmpty(v) && !values.includes(v) ? `${label} doit valoir : ${values.join(', ')}` : null,
  date: (label) => (v) => (!isEmpty(v) && !isRealDate(String(v)) ? `${label} doit être une date valide (AAAA-MM-JJ)` : null),
  notPast: (label, today) => (v) =>
    !isEmpty(v) && isRealDate(String(v)) && String(v) < today ? `${label} ne peut pas être dans le passé` : null,
  hexColor: (label) => (v) =>
    !isEmpty(v) && !HEX_COLOR_REGEX.test(String(v)) ? `${label} doit être une couleur au format #RRGGBB` : null,
  positiveInt: (label) => (v) =>
    !isEmpty(v) && !(Number.isInteger(Number(v)) && Number(v) > 0) ? `${label} doit être un identifiant valide` : null,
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

/** Convertit un paramètre d'URL en identifiant ; un id invalide donne 404 (ressource introuvable). */
export function parseId(value, message = 'Ressource introuvable') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, message);
  return id;
}

/** Valeur facultative : chaîne vide ou absente → null, sinon chaîne nettoyée. */
export const optionalText = (v) => (isEmpty(v) || String(v).trim() === '' ? null : String(v).trim());
