// Logique métier de l'authentification : inscription, connexion, jetons JWT.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/http-error.js';

const PUBLIC_FIELDS = 'id, name, email, created_at AS "createdAt"';

/** Crée un jeton signé contenant l'identifiant de l'utilisateur. */
function signToken(user) {
  return jwt.sign({ sub: String(user.id), name: user.name, email: user.email }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export async function register({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await query('SELECT 1 FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rowCount > 0) throw new HttpError(409, 'Un compte existe déjà avec cet email');

  // Le mot de passe n'est jamais stocké en clair : seulement son empreinte bcrypt.
  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING ${PUBLIC_FIELDS}`,
    [name.trim(), normalizedEmail, passwordHash],
  );

  const user = rows[0];
  return { token: signToken(user), user };
}

export async function login({ email, password }) {
  const { rows } = await query(`SELECT ${PUBLIC_FIELDS}, password_hash FROM users WHERE email = $1`, [
    email.trim().toLowerCase(),
  ]);
  const found = rows[0];

  // Même message que l'email ou le mot de passe soit faux : on ne révèle pas
  // si un compte existe pour cet email.
  if (!found || !(await bcrypt.compare(password, found.password_hash))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }

  const { password_hash, ...user } = found;
  return { token: signToken(user), user };
}

export async function getUserById(id) {
  const { rows } = await query(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'Utilisateur introuvable');
  return rows[0];
}

/** Vérifie un jeton et renvoie son contenu ; lance une 401 s'il est invalide ou expiré. */
export function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwt.secret);
  } catch {
    throw new HttpError(401, 'Jeton invalide ou expiré');
  }
}
