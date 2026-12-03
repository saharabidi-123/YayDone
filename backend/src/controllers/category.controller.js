import * as categoryService from '../services/category.service.js';
import { validate, rules, parseId } from '../utils/validate.js';

const categorySchema = {
  name: [rules.required('Le nom'), rules.minLength('Le nom', 2), rules.maxLength('Le nom', 50)],
  color: [rules.hexColor('La couleur')],
};

const idOf = (req) => parseId(req.params.id, 'Catégorie introuvable');

export async function list(req, res) {
  res.json(await categoryService.listCategories(req.user.id));
}

export async function getOne(req, res) {
  res.json(await categoryService.getCategory(idOf(req), req.user.id));
}

export async function create(req, res) {
  validate(req.body, categorySchema);
  res.status(201).json(await categoryService.createCategory(req.user.id, req.body));
}

export async function update(req, res) {
  const id = idOf(req);
  validate(req.body, categorySchema);
  res.json(await categoryService.updateCategory(id, req.user.id, req.body));
}

export async function remove(req, res) {
  await categoryService.deleteCategory(idOf(req), req.user.id);
  res.status(204).end();
}
