// Logique métier des catégories : chaque utilisateur gère ses propres catégories.
import { query } from '../config/db.js';
import { HttpError } from '../utils/http-error.js';

const DEFAULT_COLOR = '#7C3AED';

const SELECT_CATEGORY = `
  SELECT c.id, c.name, c.color, c.created_at AS "createdAt",
         COUNT(t.id)::int AS "taskCount"
  FROM categories c
  LEFT JOIN tasks t ON t.category_id = c.id
`;

/** Transforme l'erreur d'unicité PostgreSQL en message clair. */
function handleDuplicate(err) {
  if (err.code === '23505') throw new HttpError(409, 'Vous avez déjà une catégorie avec ce nom');
  throw err;
}

export async function listCategories(userId) {
  const { rows } = await query(
    `${SELECT_CATEGORY} WHERE c.user_id = $1 GROUP BY c.id ORDER BY LOWER(c.name)`,
    [userId],
  );
  return rows;
}

export async function getCategory(id, userId) {
  const { rows } = await query(`${SELECT_CATEGORY} WHERE c.id = $1 AND c.user_id = $2 GROUP BY c.id`, [
    id,
    userId,
  ]);
  // Catégorie d'un autre utilisateur → 404 : on ne révèle pas son existence.
  if (!rows[0]) throw new HttpError(404, 'Catégorie introuvable');
  return rows[0];
}

export async function createCategory(userId, { name, color }) {
  try {
    const { rows } = await query(
      'INSERT INTO categories (name, color, user_id) VALUES ($1, $2, $3) RETURNING id',
      [name.trim(), (color ?? DEFAULT_COLOR).toUpperCase(), userId],
    );
    return getCategory(rows[0].id, userId);
  } catch (err) {
    handleDuplicate(err);
  }
}

export async function updateCategory(id, userId, { name, color }) {
  await getCategory(id, userId);
  try {
    await query('UPDATE categories SET name = $1, color = $2 WHERE id = $3', [
      name.trim(),
      (color ?? DEFAULT_COLOR).toUpperCase(),
      id,
    ]);
  } catch (err) {
    handleDuplicate(err);
  }
  return getCategory(id, userId);
}

/** Supprime la catégorie ; ses tâches sont conservées, sans catégorie (ON DELETE SET NULL). */
export async function deleteCategory(id, userId) {
  await getCategory(id, userId);
  await query('DELETE FROM categories WHERE id = $1', [id]);
}

/** Vérifie qu'une catégorie (facultative) appartient bien à l'utilisateur. */
export async function assertCategoryOwned(categoryId, userId) {
  if (categoryId == null) return;
  const { rowCount } = await query('SELECT 1 FROM categories WHERE id = $1 AND user_id = $2', [categoryId, userId]);
  if (rowCount === 0) throw new HttpError(400, 'Données invalides', ['Catégorie inconnue']);
}
