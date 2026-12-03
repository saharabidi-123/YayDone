import * as taskService from '../services/task.service.js';
import { validate, rules, parseId } from '../utils/validate.js';
import { PRIORITIES, taskContentSchema, toTaskData } from '../validators/task.validator.js';

/** Contenu d'une tâche + catégorie (pour les tâches personnelles). */
const taskSchema = (isCreation) => ({
  ...taskContentSchema(isCreation),
  categoryId: [rules.positiveInt('La catégorie')],
});

const idOf = (req) => parseId(req.params.id, 'Tâche introuvable');

export async function list(req, res) {
  validate(req.query, {
    status: [rules.oneOf('Le statut', ['TODO', 'DONE'])],
    priority: [rules.oneOf('La priorité', PRIORITIES)],
    categoryId: [rules.positiveInt('La catégorie')],
  });
  const { status, priority, categoryId } = req.query;
  res.json(
    await taskService.listMyTasks(req.user.id, {
      status,
      priority,
      categoryId: categoryId ? Number(categoryId) : undefined,
    }),
  );
}

export async function listProposals(req, res) {
  res.json(await taskService.listProposals(req.user.id));
}

export async function getOne(req, res) {
  res.json(await taskService.getTask(idOf(req), req.user.id));
}

export async function create(req, res) {
  validate(req.body, taskSchema(true));
  res.status(201).json(await taskService.createPersonalTask(req.user.id, toTaskData(req.body)));
}

export async function update(req, res) {
  const id = idOf(req);
  validate(req.body, taskSchema(false));
  res.json(await taskService.updateTask(id, req.user.id, toTaskData(req.body)));
}

export async function updateStatus(req, res) {
  const id = idOf(req);
  validate(req.body, {
    status: [rules.required('Le statut'), rules.oneOf('Le statut', ['TODO', 'DONE', 'REFUSED'])],
  });
  res.json(await taskService.updateStatus(id, req.user.id, req.body.status));
}

export async function updateCategory(req, res) {
  const id = idOf(req);
  validate(req.body ?? {}, { categoryId: [rules.positiveInt('La catégorie')] });
  const categoryId = req.body?.categoryId ? Number(req.body.categoryId) : null;
  res.json(await taskService.updateCategory(id, req.user.id, categoryId));
}

export async function remove(req, res) {
  await taskService.deleteTask(idOf(req), req.user.id);
  res.status(204).end();
}
