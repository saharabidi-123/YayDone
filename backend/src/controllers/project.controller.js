import * as projectService from '../services/project.service.js';
import { validate, rules, parseId, optionalText } from '../utils/validate.js';
import { taskContentSchema, toTaskData } from '../validators/task.validator.js';

const projectSchema = {
  name: [rules.required('Le nom'), rules.minLength('Le nom', 3), rules.maxLength('Le nom', 100)],
  description: [rules.maxLength('La description', 1000)],
};

const assigneeSchema = {
  assigneeEmail: [rules.required("L'email du destinataire"), rules.email("L'email du destinataire")],
};

const toProjectData = (body) => ({ name: body.name.trim(), description: optionalText(body.description) });
const projectIdOf = (req) => parseId(req.params.id, 'Projet introuvable');
const taskIdOf = (req) => parseId(req.params.taskId, 'Suggestion introuvable');

export async function list(req, res) {
  res.json(await projectService.listProjects(req.user.id));
}

export async function getOne(req, res) {
  res.json(await projectService.getProject(projectIdOf(req), req.user.id));
}

export async function create(req, res) {
  validate(req.body, projectSchema);
  res.status(201).json(await projectService.createProject(req.user.id, toProjectData(req.body)));
}

export async function update(req, res) {
  const id = projectIdOf(req);
  validate(req.body, projectSchema);
  res.json(await projectService.updateProject(id, req.user.id, toProjectData(req.body)));
}

export async function remove(req, res) {
  await projectService.deleteProject(projectIdOf(req), req.user.id);
  res.status(204).end();
}

export async function proposeTask(req, res) {
  const id = projectIdOf(req);
  validate(req.body, { ...taskContentSchema(true), ...assigneeSchema });
  const task = await projectService.proposeTask(id, req.user.id, toTaskData(req.body), req.body.assigneeEmail);
  res.status(201).json(task);
}

export async function suggestTask(req, res) {
  const id = projectIdOf(req);
  validate(req.body, taskContentSchema(true));
  res.status(201).json(await projectService.suggestTask(id, req.user.id, toTaskData(req.body)));
}

export async function approveSuggestion(req, res) {
  const id = projectIdOf(req);
  const taskId = taskIdOf(req);
  validate(req.body, assigneeSchema);
  res.json(await projectService.approveSuggestion(id, taskId, req.user.id, req.body.assigneeEmail));
}

export async function rejectSuggestion(req, res) {
  res.json(await projectService.rejectSuggestion(projectIdOf(req), taskIdOf(req), req.user.id));
}
