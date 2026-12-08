import * as taskService from '../services/task.service.js';
import { validate, rules, parseId } from '../utils/validate.js';
import { PRIORITIES, taskContentSchema, toTaskData } from '../validators/task.validator.js';

/** Contenu d'une tâche + catégorie (pour les tâches personnelles). */
const taskSchema = (isCreation) => ({
  ...taskContentSchema(isCreation),
  categoryId: [rules.positiveInt('Category')],
});

const idOf = (req) => parseId(req.params.id, 'Task not found');

export async function list(req, res) {
  validate(req.query, {
    status: [rules.oneOf('Status', ['TODO', 'DONE'])],
    priority: [rules.oneOf('Priority', PRIORITIES)],
    categoryId: [rules.positiveInt('Category')],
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
    status: [rules.required('Status'), rules.oneOf('Status', ['TODO', 'DONE', 'REFUSED'])],
  });
  res.json(await taskService.updateStatus(id, req.user.id, req.body.status));
}

export async function updateCategory(req, res) {
  const id = idOf(req);
  validate(req.body ?? {}, { categoryId: [rules.positiveInt('Category')] });
  const categoryId = req.body?.categoryId ? Number(req.body.categoryId) : null;
  res.json(await taskService.updateCategory(id, req.user.id, categoryId));
}

export async function remove(req, res) {
  await taskService.deleteTask(idOf(req), req.user.id);
  res.status(204).end();
}
