// Contrôleur : fait le lien entre HTTP (req / res) et le service métier.
// Il valide les entrées, appelle le service et choisit le code de réponse.
import * as authService from '../services/auth.service.js';
import { validate, rules } from '../utils/validate.js';

export async function register(req, res) {
  validate(req.body, {
    name: [rules.required('Name'), rules.minLength('Name', 2), rules.maxLength('Name', 100)],
    email: [rules.required('Email'), rules.email('Email'), rules.maxLength('Email', 255)],
    password: [rules.required('Password'), rules.minLength('Password', 8)],
  });
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function login(req, res) {
  validate(req.body, {
    email: [rules.required('Email'), rules.email('Email')],
    password: [rules.required('Password')],
  });
  const result = await authService.login(req.body);
  res.json(result);
}

export async function me(req, res) {
  const user = await authService.getUserById(req.user.id);
  res.json(user);
}
