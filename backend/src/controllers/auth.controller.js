// Contrôleur : fait le lien entre HTTP (req / res) et le service métier.
// Il valide les entrées, appelle le service et choisit le code de réponse.
import * as authService from '../services/auth.service.js';
import { validate, rules } from '../utils/validate.js';

export async function register(req, res) {
  validate(req.body, {
    name: [rules.required('Le nom'), rules.minLength('Le nom', 2), rules.maxLength('Le nom', 100)],
    email: [rules.required("L'email"), rules.email("L'email"), rules.maxLength("L'email", 255)],
    password: [rules.required('Le mot de passe'), rules.minLength('Le mot de passe', 8)],
  });
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function login(req, res) {
  validate(req.body, {
    email: [rules.required("L'email"), rules.email("L'email")],
    password: [rules.required('Le mot de passe')],
  });
  const result = await authService.login(req.body);
  res.json(result);
}

export async function me(req, res) {
  const user = await authService.getUserById(req.user.id);
  res.json(user);
}
