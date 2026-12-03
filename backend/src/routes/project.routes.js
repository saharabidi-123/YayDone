import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(requireAuth); // toutes les routes des projets exigent d'être connecté

/**
 * @openapi
 * components:
 *   schemas:
 *     Project:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         name: { type: string, example: Site du club }
 *         description: { type: string, nullable: true, example: Refonte du site web du club informatique }
 *         ownerId: { type: integer, example: 1 }
 *         ownerName: { type: string, example: Sahar }
 *         isOwner: { type: boolean, description: Vrai si l'utilisateur connecté est le propriétaire, example: true }
 *         acceptedCount: { type: integer, description: Tâches acceptées (TODO + DONE), example: 4 }
 *         doneCount: { type: integer, description: Tâches terminées, example: 1 }
 *         progress: { type: integer, description: Avancement en % (doneCount / acceptedCount), example: 25 }
 *         pendingProposalCount: { type: integer, description: Propositions en attente d'acceptation, example: 1 }
 *         pendingSuggestionCount: { type: integer, description: Suggestions en attente du propriétaire, example: 1 }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     ProjectDetail:
 *       allOf:
 *         - $ref: '#/components/schemas/Project'
 *         - type: object
 *           properties:
 *             tasks:
 *               type: array
 *               description: |
 *                 Propriétaire : toutes les tâches du projet (tous statuts).
 *                 Membre : tâches acceptées (TODO, DONE) et ses propres suggestions en attente.
 *               items: { $ref: '#/components/schemas/Task' }
 *     ProjectInput:
 *       type: object
 *       required: [name]
 *       properties:
 *         name: { type: string, minLength: 3, maxLength: 100, example: Organisation du hackathon }
 *         description: { type: string, maxLength: 1000, nullable: true, example: Édition 2027 du hackathon de l'école }
 *     ProposeTaskInput:
 *       type: object
 *       required: [title, assigneeEmail]
 *       properties:
 *         title: { type: string, minLength: 3, maxLength: 150, example: Réserver la salle }
 *         description: { type: string, maxLength: 1000, nullable: true, example: Amphi A, samedi matin }
 *         priority: { type: string, enum: [LOW, MEDIUM, HIGH], default: MEDIUM, example: HIGH }
 *         dueDate: { type: string, format: date, nullable: true, description: Ne peut pas être dans le passé, example: '2026-12-15' }
 *         assigneeEmail:
 *           type: string
 *           format: email
 *           description: Email de la personne à qui la tâche est proposée (son propre email = tâche acceptée directement)
 *           example: amine@yaydone.dev
 *     SuggestTaskInput:
 *       type: object
 *       required: [title]
 *       properties:
 *         title: { type: string, minLength: 3, maxLength: 150, example: Créer une page FAQ }
 *         description: { type: string, maxLength: 1000, nullable: true, example: Regrouper les questions fréquentes }
 *         priority: { type: string, enum: [LOW, MEDIUM, HIGH], default: MEDIUM, example: LOW }
 *         dueDate: { type: string, format: date, nullable: true, example: '2026-12-20' }
 *     AssigneeInput:
 *       type: object
 *       required: [assigneeEmail]
 *       properties:
 *         assigneeEmail: { type: string, format: email, description: Personne qui réalisera la tâche, example: amine@yaydone.dev }
 *   parameters:
 *     ProjectId:
 *       in: path
 *       name: id
 *       required: true
 *       description: Identifiant du projet
 *       schema: { type: integer, example: 1 }
 *     SuggestionId:
 *       in: path
 *       name: taskId
 *       required: true
 *       description: Identifiant de la tâche suggérée
 *       schema: { type: integer, example: 6 }
 *   responses:
 *     UserNotFound:
 *       description: Projet introuvable, ou aucun utilisateur avec cet email
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Error' }
 */

/**
 * @openapi
 * /api/projects:
 *   get:
 *     tags: [Projets]
 *     summary: Mes projets
 *     description: Projets dont je suis propriétaire ou membre (au moins une tâche acceptée), les plus récemment modifiés d'abord, avec leur avancement.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des projets
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Project' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Projets]
 *     summary: Créer un projet
 *     description: L'utilisateur connecté devient propriétaire du projet.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProjectInput' }
 *     responses:
 *       201:
 *         description: Projet créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ProjectDetail' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', projectController.list);
router.post('/', projectController.create);

/**
 * @openapi
 * /api/projects/{id}:
 *   get:
 *     tags: [Projets]
 *     summary: Détail d'un projet
 *     description: Le projet, son avancement et ses tâches (selon le rôle de l'utilisateur). Accessible au propriétaire et aux membres.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ProjectId' }]
 *     responses:
 *       200:
 *         description: Le projet et ses tâches
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ProjectDetail' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   put:
 *     tags: [Projets]
 *     summary: Modifier un projet
 *     description: Réservé au propriétaire.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ProjectId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProjectInput' }
 *     responses:
 *       200:
 *         description: Projet modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ProjectDetail' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Projets]
 *     summary: Supprimer un projet
 *     description: Réservé au propriétaire. Toutes les tâches du projet sont supprimées, y compris dans les to-do lists des membres.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ProjectId' }]
 *     responses:
 *       204: { description: Projet supprimé }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', projectController.getOne);
router.put('/:id', projectController.update);
router.delete('/:id', projectController.remove);

/**
 * @openapi
 * /api/projects/{id}/tasks:
 *   post:
 *     tags: [Projets]
 *     summary: Proposer une tâche à un utilisateur
 *     description: |
 *       Réservé au propriétaire. La tâche est créée avec le statut PROPOSED et apparaît dans
 *       les propositions du destinataire, qui l'accepte ou la refuse.
 *       Si le destinataire est le propriétaire lui-même, la tâche est directement acceptée (TODO).
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ProjectId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ProposeTaskInput' }
 *     responses:
 *       201:
 *         description: Tâche proposée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/UserNotFound' }
 */
router.post('/:id/tasks', projectController.proposeTask);

/**
 * @openapi
 * /api/projects/{id}/suggestions:
 *   post:
 *     tags: [Projets]
 *     summary: Suggérer une tâche (membre)
 *     description: |
 *       Un membre du projet suggère une nouvelle tâche. Elle est créée avec le statut SUGGESTED,
 *       sans destinataire, et attend la décision du propriétaire.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ProjectId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SuggestTaskInput' }
 *     responses:
 *       201:
 *         description: Suggestion créée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400:
 *         description: Données invalides, ou l'utilisateur est le propriétaire (il propose directement)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.post('/:id/suggestions', projectController.suggestTask);

/**
 * @openapi
 * /api/projects/{id}/suggestions/{taskId}/approve:
 *   post:
 *     tags: [Projets]
 *     summary: Accepter une suggestion et choisir le destinataire
 *     description: |
 *       Réservé au propriétaire. La suggestion devient une proposition (PROPOSED) pour la personne choisie,
 *       qui doit à son tour l'accepter. Si le propriétaire se la donne, elle est directement acceptée (TODO).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *       - $ref: '#/components/parameters/SuggestionId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AssigneeInput' }
 *     responses:
 *       200:
 *         description: Suggestion acceptée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400:
 *         description: Données invalides, ou la tâche n'est pas une suggestion en attente
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/UserNotFound' }
 */
router.post('/:id/suggestions/:taskId/approve', projectController.approveSuggestion);

/**
 * @openapi
 * /api/projects/{id}/suggestions/{taskId}/reject:
 *   post:
 *     tags: [Projets]
 *     summary: Refuser une suggestion
 *     description: Réservé au propriétaire. La suggestion passe au statut REFUSED.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/ProjectId'
 *       - $ref: '#/components/parameters/SuggestionId'
 *     responses:
 *       200:
 *         description: Suggestion refusée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400:
 *         description: La tâche n'est pas une suggestion en attente
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.post('/:id/suggestions/:taskId/reject', projectController.rejectSuggestion);

export default router;
