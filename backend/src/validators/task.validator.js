// Règles de validation du contenu d'une tâche, partagées entre
// les routes des tâches et les routes des projets (proposer / suggérer une tâche).
import { rules, optionalText } from '../utils/validate.js';
import { today } from '../utils/dates.js';

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

/**
 * @param {boolean} isCreation  à la création, l'échéance ne peut pas être dans le passé ;
 *                              à la modification si (pour corriger une tâche en retard).
 */
export const taskContentSchema = (isCreation) => ({
  title: [rules.required('Title'), rules.minLength('Title', 3), rules.maxLength('Title', 150)],
  description: [rules.maxLength('Description', 1000)],
  priority: [rules.oneOf('Priority', PRIORITIES)],
  dueDate: isCreation
    ? [rules.date('Due date'), rules.notPast('Due date', today())]
    : [rules.date('Due date')],
});

/** Nettoie le corps de la requête : valeurs par défaut et champs vides → null. */
export const toTaskData = (body) => ({
  title: body.title.trim(),
  description: optionalText(body.description),
  priority: body.priority ?? 'MEDIUM',
  dueDate: optionalText(body.dueDate),
  categoryId: body.categoryId ? Number(body.categoryId) : null,
});
