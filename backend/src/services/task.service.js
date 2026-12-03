// Logique métier des tâches : tâches personnelles, tâches reçues d'un projet,
// changements de statut (accepter, refuser, cocher, décocher) et droits d'accès.
import { query } from '../config/db.js';
import { HttpError } from '../utils/http-error.js';
import { assertCategoryOwned } from './category.service.js';

/** Requête de base : une tâche avec son projet, sa catégorie et les noms des personnes liées. */
export const SELECT_TASK = `
  SELECT t.id, t.title, t.description, t.priority,
         t.due_date      AS "dueDate",
         t.status,
         t.completed_at  AS "completedAt",
         t.created_at    AS "createdAt",
         t.updated_at    AS "updatedAt",
         t.user_id       AS "userId",
         assignee.name   AS "assigneeName",
         t.created_by    AS "createdBy",
         creator.name    AS "createdByName",
         CASE WHEN p.id IS NULL THEN NULL
              ELSE json_build_object('id', p.id, 'name', p.name, 'ownerId', p.owner_id) END AS project,
         CASE WHEN c.id IS NULL THEN NULL
              ELSE json_build_object('id', c.id, 'name', c.name, 'color', c.color) END AS category
  FROM tasks t
  LEFT JOIN users assignee ON assignee.id = t.user_id
  JOIN users creator       ON creator.id  = t.created_by
  LEFT JOIN projects p     ON p.id = t.project_id
  LEFT JOIN categories c   ON c.id = t.category_id
`;

/** Tri : tâches non terminées d'abord, puis échéance la plus proche, puis priorité. */
export const ORDER_TASKS = `
  ORDER BY (t.status = 'DONE'),
           t.due_date NULLS LAST,
           CASE t.priority WHEN 'HIGH' THEN 0 WHEN 'MEDIUM' THEN 1 ELSE 2 END,
           t.created_at DESC
`;

/** Changements de statut autorisés pour le destinataire d'une tâche. */
const TRANSITIONS = {
  PROPOSED: ['TODO', 'REFUSED'], // accepter / refuser
  TODO: ['DONE'], // cocher
  DONE: ['TODO'], // décocher
};

// ------------------------------------------------------------------ droits

const isAssignee = (task, userId) => task.userId === userId;
const isProjectOwner = (task, userId) => task.project?.ownerId === userId;
const isOwnSuggestion = (task, userId) => task.status === 'SUGGESTED' && task.createdBy === userId;

/** Peut voir la tâche : celui qui la réalise, le propriétaire du projet, ou l'auteur d'une suggestion. */
const canView = (task, userId) =>
  isAssignee(task, userId) || isProjectOwner(task, userId) || isOwnSuggestion(task, userId);

// ------------------------------------------------------------------ lecture

async function findTask(id) {
  const { rows } = await query(`${SELECT_TASK} WHERE t.id = $1`, [id]);
  return rows[0] ?? null;
}

/** Renvoie la tâche si l'utilisateur a le droit de la voir, sinon 404 (on ne révèle pas son existence). */
export async function getTask(id, userId) {
  const task = await findTask(id);
  if (!task || !canView(task, userId)) throw new HttpError(404, 'Tâche introuvable');
  return task;
}

/** Ma to-do list : mes tâches acceptées ou personnelles (TODO et DONE), avec filtres facultatifs. */
export async function listMyTasks(userId, { status, priority, categoryId } = {}) {
  const conditions = ['t.user_id = $1', "t.status IN ('TODO', 'DONE')"];
  const params = [userId];

  if (status) {
    params.push(status);
    conditions.push(`t.status = $${params.length}`);
  }
  if (priority) {
    params.push(priority);
    conditions.push(`t.priority = $${params.length}`);
  }
  if (categoryId) {
    params.push(categoryId);
    conditions.push(`t.category_id = $${params.length}`);
  }

  const { rows } = await query(`${SELECT_TASK} WHERE ${conditions.join(' AND ')} ${ORDER_TASKS}`, params);
  return rows;
}

/** Les tâches qu'on m'a proposées et que je n'ai pas encore acceptées ou refusées. */
export async function listProposals(userId) {
  const { rows } = await query(
    `${SELECT_TASK} WHERE t.user_id = $1 AND t.status = 'PROPOSED' ORDER BY t.created_at DESC`,
    [userId],
  );
  return rows;
}

// ------------------------------------------------------------------ écriture

/** Crée une tâche personnelle (sans projet), directement dans la to-do list. */
export async function createPersonalTask(userId, data) {
  await assertCategoryOwned(data.categoryId, userId);
  const { rows } = await query(
    `INSERT INTO tasks (title, description, priority, due_date, category_id, status, user_id, created_by)
     VALUES ($1, $2, $3, $4, $5, 'TODO', $6, $6)
     RETURNING id`,
    [data.title, data.description, data.priority, data.dueDate, data.categoryId, userId],
  );
  return getTask(rows[0].id, userId);
}

/**
 * Modifie le contenu d'une tâche.
 * - Tâche personnelle : son propriétaire modifie tout, catégorie comprise.
 * - Tâche de projet : seul le propriétaire du projet modifie le contenu ;
 *   la catégorie appartient au destinataire (route PATCH /category).
 */
export async function updateTask(id, userId, data) {
  const task = await getTask(id, userId);

  if (!task.project) {
    await assertCategoryOwned(data.categoryId, userId);
    await query(
      `UPDATE tasks SET title = $1, description = $2, priority = $3, due_date = $4, category_id = $5,
              updated_at = NOW()
       WHERE id = $6`,
      [data.title, data.description, data.priority, data.dueDate, data.categoryId, id],
    );
  } else {
    if (!isProjectOwner(task, userId)) {
      throw new HttpError(403, 'Seul le propriétaire du projet peut modifier cette tâche');
    }
    await query(
      `UPDATE tasks SET title = $1, description = $2, priority = $3, due_date = $4, updated_at = NOW()
       WHERE id = $5`,
      [data.title, data.description, data.priority, data.dueDate, id],
    );
  }
  return getTask(id, userId);
}

/** Accepter / refuser une proposition, cocher / décocher une tâche : réservé au destinataire. */
export async function updateStatus(id, userId, newStatus) {
  const task = await getTask(id, userId);

  if (!isAssignee(task, userId)) {
    throw new HttpError(403, 'Seule la personne qui réalise la tâche peut changer son statut');
  }
  if (!TRANSITIONS[task.status]?.includes(newStatus)) {
    throw new HttpError(400, `Changement de statut impossible : ${task.status} → ${newStatus}`);
  }

  // Le "::varchar" indique à PostgreSQL le type du paramètre $1, utilisé deux fois.
  await query(
    `UPDATE tasks
     SET status = $1::varchar,
         completed_at = CASE WHEN $1::varchar = 'DONE' THEN NOW() ELSE NULL END,
         updated_at = NOW()
     WHERE id = $2`,
    [newStatus, id],
  );
  return getTask(id, userId);
}

/** Le destinataire range une tâche (personnelle ou reçue) dans une de SES catégories. */
export async function updateCategory(id, userId, categoryId) {
  const task = await getTask(id, userId);

  if (!isAssignee(task, userId) || !['TODO', 'DONE'].includes(task.status)) {
    throw new HttpError(403, 'Vous ne pouvez classer que les tâches de votre to-do list');
  }
  await assertCategoryOwned(categoryId, userId);
  await query('UPDATE tasks SET category_id = $1, updated_at = NOW() WHERE id = $2', [categoryId, id]);
  return getTask(id, userId);
}

/**
 * Supprime une tâche.
 * - Tâche personnelle : son propriétaire.
 * - Tâche de projet : le propriétaire du projet, ou l'auteur d'une suggestion encore en attente.
 */
export async function deleteTask(id, userId) {
  const task = await getTask(id, userId);

  const allowed = task.project
    ? isProjectOwner(task, userId) || isOwnSuggestion(task, userId)
    : isAssignee(task, userId);

  if (!allowed) throw new HttpError(403, 'Seul le propriétaire du projet peut supprimer cette tâche');
  await query('DELETE FROM tasks WHERE id = $1', [id]);
}
