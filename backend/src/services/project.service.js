// Logique métier des projets : CRUD, propositions de tâches (propriétaire → utilisateur)
// et suggestions (membre → propriétaire), avec les droits d'accès.
import { query } from '../config/db.js';
import { HttpError } from '../utils/http-error.js';
import { SELECT_TASK, ORDER_TASKS, getTask } from './task.service.js';

/** Projet + compteurs calculés à partir de ses tâches. */
const SELECT_PROJECT = `
  SELECT p.id, p.name, p.description,
         p.owner_id   AS "ownerId",
         owner.name   AS "ownerName",
         p.created_at AS "createdAt",
         p.updated_at AS "updatedAt",
         COUNT(t.id) FILTER (WHERE t.status IN ('TODO', 'DONE'))::int AS "acceptedCount",
         COUNT(t.id) FILTER (WHERE t.status = 'DONE')::int            AS "doneCount",
         COUNT(t.id) FILTER (WHERE t.status = 'PROPOSED')::int        AS "pendingProposalCount",
         COUNT(t.id) FILTER (WHERE t.status = 'SUGGESTED')::int       AS "pendingSuggestionCount"
  FROM projects p
  JOIN users owner  ON owner.id = p.owner_id
  LEFT JOIN tasks t ON t.project_id = p.id
`;

/** Membre = au moins une tâche acceptée (TODO ou DONE) dans le projet. */
const IS_MEMBER = `
  EXISTS (SELECT 1 FROM tasks m
          WHERE m.project_id = p.id AND m.user_id = $1 AND m.status IN ('TODO', 'DONE'))
`;

/** Ajoute isOwner et l'avancement en % (tâches terminées / tâches acceptées). */
function withProgress(project, userId) {
  return {
    ...project,
    isOwner: project.ownerId === userId,
    progress: project.acceptedCount === 0 ? 0 : Math.round((project.doneCount / project.acceptedCount) * 100),
  };
}

// ------------------------------------------------------------------ accès

/**
 * Charge un projet et le rôle de l'utilisateur.
 * Ni propriétaire ni membre → 404 (on ne révèle pas l'existence du projet).
 */
async function getAccess(projectId, userId) {
  const { rows } = await query(`${SELECT_PROJECT} WHERE p.id = $1 GROUP BY p.id, owner.name`, [projectId]);
  const project = rows[0];
  if (!project) throw new HttpError(404, 'Projet introuvable');

  const isOwner = project.ownerId === userId;
  if (!isOwner) {
    const member = await query(
      "SELECT 1 FROM tasks WHERE project_id = $1 AND user_id = $2 AND status IN ('TODO', 'DONE')",
      [projectId, userId],
    );
    if (member.rowCount === 0) throw new HttpError(404, 'Projet introuvable');
  }

  return { project: withProgress(project, userId), isOwner };
}

async function assertOwner(projectId, userId) {
  const access = await getAccess(projectId, userId);
  if (!access.isOwner) throw new HttpError(403, 'Seul le propriétaire du projet peut faire cette action');
  return access;
}

async function findUserByEmail(email) {
  const { rows } = await query('SELECT id FROM users WHERE email = $1', [email.trim().toLowerCase()]);
  if (!rows[0]) throw new HttpError(404, 'Aucun utilisateur avec cet email');
  return rows[0].id;
}

// ------------------------------------------------------------------ CRUD

/** Les projets dont je suis propriétaire ou membre, les plus récemment modifiés d'abord. */
export async function listProjects(userId) {
  const { rows } = await query(
    `${SELECT_PROJECT}
     WHERE p.owner_id = $1 OR ${IS_MEMBER}
     GROUP BY p.id, owner.name
     ORDER BY p.updated_at DESC`,
    [userId],
  );
  return rows.map((p) => withProgress(p, userId));
}

/**
 * Détail d'un projet avec ses tâches.
 * - Propriétaire : toutes les tâches (propositions, suggestions et refus compris).
 * - Membre (lecture seule) : les tâches acceptées, plus ses propres suggestions en attente.
 */
export async function getProject(projectId, userId) {
  const { project, isOwner } = await getAccess(projectId, userId);

  const visibility = isOwner
    ? ''
    : "AND (t.status IN ('TODO', 'DONE') OR (t.status = 'SUGGESTED' AND t.created_by = $2))";
  const { rows: tasks } = await query(
    `${SELECT_TASK} WHERE t.project_id = $1 ${visibility} ${ORDER_TASKS}`,
    isOwner ? [projectId] : [projectId, userId],
  );

  return { ...project, tasks };
}

export async function createProject(userId, { name, description }) {
  const { rows } = await query(
    'INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING id',
    [name, description, userId],
  );
  return getProject(rows[0].id, userId);
}

export async function updateProject(projectId, userId, { name, description }) {
  await assertOwner(projectId, userId);
  await query('UPDATE projects SET name = $1, description = $2, updated_at = NOW() WHERE id = $3', [
    name,
    description,
    projectId,
  ]);
  return getProject(projectId, userId);
}

/** Supprime le projet ; ses tâches sont supprimées aussi (ON DELETE CASCADE, règle R6). */
export async function deleteProject(projectId, userId) {
  await assertOwner(projectId, userId);
  await query('DELETE FROM projects WHERE id = $1', [projectId]);
}

// ------------------------------------------------------------------ propositions et suggestions

/** Marque le projet comme modifié (pour le tri « plus récents d'abord »). */
const touchProject = (projectId) => query('UPDATE projects SET updated_at = NOW() WHERE id = $1', [projectId]);

/**
 * Le propriétaire propose une tâche à un utilisateur (par email).
 * Se la proposer à soi-même l'ajoute directement à sa to-do list (règle R18).
 */
export async function proposeTask(projectId, userId, data, assigneeEmail) {
  await assertOwner(projectId, userId);
  const assigneeId = await findUserByEmail(assigneeEmail);
  const status = assigneeId === userId ? 'TODO' : 'PROPOSED';

  const { rows } = await query(
    `INSERT INTO tasks (title, description, priority, due_date, status, user_id, project_id, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [data.title, data.description, data.priority, data.dueDate, status, assigneeId, projectId, userId],
  );
  await touchProject(projectId);
  return getTask(rows[0].id, userId);
}

/** Un membre suggère une tâche ; elle attend la décision du propriétaire (statut SUGGESTED). */
export async function suggestTask(projectId, userId, data) {
  const { isOwner } = await getAccess(projectId, userId);
  if (isOwner) {
    throw new HttpError(400, 'Le propriétaire propose directement des tâches (POST /api/projects/{id}/tasks)');
  }

  const { rows } = await query(
    `INSERT INTO tasks (title, description, priority, due_date, status, user_id, project_id, created_by)
     VALUES ($1, $2, $3, $4, 'SUGGESTED', NULL, $5, $6)
     RETURNING id`,
    [data.title, data.description, data.priority, data.dueDate, projectId, userId],
  );
  await touchProject(projectId);
  return getTask(rows[0].id, userId);
}

/** Charge une suggestion en attente du projet (propriétaire uniquement). */
async function getPendingSuggestion(projectId, taskId, userId) {
  await assertOwner(projectId, userId);
  const { rows } = await query('SELECT status FROM tasks WHERE id = $1 AND project_id = $2', [taskId, projectId]);
  if (!rows[0]) throw new HttpError(404, 'Suggestion introuvable');
  if (rows[0].status !== 'SUGGESTED') throw new HttpError(400, "Cette tâche n'est pas une suggestion en attente");
}

/**
 * Le propriétaire accepte une suggestion et choisit qui la réalisera.
 * La tâche devient une proposition pour cette personne (ou directement TODO si c'est lui).
 */
export async function approveSuggestion(projectId, taskId, userId, assigneeEmail) {
  await getPendingSuggestion(projectId, taskId, userId);
  const assigneeId = await findUserByEmail(assigneeEmail);
  const status = assigneeId === userId ? 'TODO' : 'PROPOSED';

  await query('UPDATE tasks SET status = $1, user_id = $2, updated_at = NOW() WHERE id = $3', [
    status,
    assigneeId,
    taskId,
  ]);
  await touchProject(projectId);
  return getTask(taskId, userId);
}

/** Le propriétaire refuse une suggestion. */
export async function rejectSuggestion(projectId, taskId, userId) {
  await getPendingSuggestion(projectId, taskId, userId);
  await query("UPDATE tasks SET status = 'REFUSED', updated_at = NOW() WHERE id = $1", [taskId]);
  await touchProject(projectId);
  return getTask(taskId, userId);
}
