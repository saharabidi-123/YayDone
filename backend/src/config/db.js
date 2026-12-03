// Connexion à PostgreSQL via un "pool" : un ensemble de connexions réutilisées
// par toutes les requêtes, plutôt que d'ouvrir une connexion à chaque fois.
import pg from 'pg';
import { env } from './env.js';

// Par défaut, pg renvoie les colonnes DATE sous forme d'objet Date (avec décalage
// de fuseau horaire). On les garde en texte "AAAA-MM-JJ", plus simple pour Angular.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool(env.db);

/** Exécute une requête SQL paramétrée ($1, $2…) — protège contre l'injection SQL. */
export const query = (text, params) => pool.query(text, params);

/**
 * Attend que la base soit prête (utile au démarrage dans Docker,
 * quand l'API démarre avant que PostgreSQL accepte les connexions).
 */
export async function waitForDb(retries = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await pool.query('SELECT 1');
      console.log('✅ Connecté à PostgreSQL');
      return;
    } catch (err) {
      console.log(`⏳ Base indisponible (tentative ${attempt}/${retries}) : ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error('Impossible de se connecter à PostgreSQL');
}
