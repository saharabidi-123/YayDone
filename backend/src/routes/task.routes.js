import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(requireAuth); // toutes les routes des tâches exigent d'être connecté

/**
 * @openapi
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         title: { type: string, example: Préparer la soutenance }
 *         description: { type: string, nullable: true, example: Slides + répétition de la démo }
 *         priority: { type: string, enum: [LOW, MEDIUM, HIGH], example: HIGH }
 *         dueDate: { type: string, format: date, nullable: true, example: '2026-12-10' }
 *         status:
 *           type: string
 *           enum: [SUGGESTED, PROPOSED, TODO, DONE, REFUSED]
 *           description: |
 *             - **SUGGESTED** : idée d'un membre, en attente du propriétaire du projet
 *             - **PROPOSED** : proposée à l'utilisateur, en attente de son acceptation
 *             - **TODO** : dans la to-do list
 *             - **DONE** : terminée
 *             - **REFUSED** : refusée
 *           example: TODO
 *         completedAt: { type: string, format: date-time, nullable: true }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *         userId: { type: integer, nullable: true, description: Personne qui réalise la tâche, example: 1 }
 *         assigneeName: { type: string, nullable: true, example: Sahar }
 *         createdBy: { type: integer, description: Personne qui a créé la tâche, example: 1 }
 *         createdByName: { type: string, example: Sahar }
 *         project:
 *           type: object
 *           nullable: true
 *           description: null pour une tâche personnelle
 *           properties:
 *             id: { type: integer, example: 1 }
 *             name: { type: string, example: Site du club }
 *             ownerId: { type: integer, example: 1 }
 *         category:
 *           type: object
 *           nullable: true
 *           properties:
 *             id: { type: integer, example: 1 }
 *             name: { type: string, example: Études }
 *             color: { type: string, example: '#6366F1' }
 *     TaskInput:
 *       type: object
 *       required: [title]
 *       properties:
 *         title: { type: string, minLength: 3, maxLength: 150, example: Réviser le chapitre 3 }
 *         description: { type: string, maxLength: 1000, nullable: true, example: Exercices 1 à 5 }
 *         priority: { type: string, enum: [LOW, MEDIUM, HIGH], default: MEDIUM, example: HIGH }
 *         dueDate:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: AAAA-MM-JJ. Ne peut pas être dans le passé à la création.
 *           example: '2026-12-20'
 *         categoryId:
 *           type: integer
 *           nullable: true
 *           description: Une de mes catégories. Ignoré pour une tâche de projet (voir PATCH /category).
 *           example: 1
 *     StatusInput:
 *       type: object
 *       required: [status]
 *       properties:
 *         status:
 *           type: string
 *           enum: [TODO, DONE, REFUSED]
 *           description: |
 *             Transitions autorisées (destinataire uniquement) :
 *             - PROPOSED → TODO (accepter) ou REFUSED (refuser)
 *             - TODO → DONE (cocher)
 *             - DONE → TODO (décocher)
 *           example: DONE
 *     CategoryAssignInput:
 *       type: object
 *       properties:
 *         categoryId: { type: integer, nullable: true, description: null pour retirer la catégorie, example: 2 }
 *   parameters:
 *     TaskId:
 *       in: path
 *       name: id
 *       required: true
 *       description: Identifiant de la tâche
 *       schema: { type: integer, example: 1 }
 */

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     tags: [Tâches]
 *     summary: Ma to-do list
 *     description: |
 *       Renvoie mes tâches personnelles et les tâches de projet que j'ai acceptées (statuts TODO et DONE).
 *       Tri : non terminées d'abord, puis échéance la plus proche, puis priorité.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         description: Filtrer par statut
 *         schema: { type: string, enum: [TODO, DONE] }
 *       - in: query
 *         name: priority
 *         description: Filtrer par priorité
 *         schema: { type: string, enum: [LOW, MEDIUM, HIGH] }
 *       - in: query
 *         name: categoryId
 *         description: Filtrer par catégorie
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Liste des tâches
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Task' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Tâches]
 *     summary: Créer une tâche personnelle
 *     description: La tâche est ajoutée directement à ma to-do list (statut TODO), sans projet.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TaskInput' }
 *     responses:
 *       201:
 *         description: Tâche créée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', taskController.list);
router.post('/', taskController.create);

/**
 * @openapi
 * /api/tasks/proposals:
 *   get:
 *     tags: [Tâches]
 *     summary: Mes propositions en attente
 *     description: Tâches que d'autres utilisateurs m'ont proposées dans leurs projets (statut PROPOSED). Je peux les accepter ou les refuser avec PATCH /api/tasks/{id}/status.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des propositions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Task' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/proposals', taskController.listProposals);

/**
 * @openapi
 * /api/tasks/{id}:
 *   get:
 *     tags: [Tâches]
 *     summary: Détail d'une tâche
 *     description: Visible par la personne qui la réalise, le propriétaire du projet, ou l'auteur d'une suggestion.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/TaskId' }]
 *     responses:
 *       200:
 *         description: La tâche
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   put:
 *     tags: [Tâches]
 *     summary: Modifier une tâche
 *     description: |
 *       - Tâche personnelle : modifiable par son propriétaire (catégorie comprise).
 *       - Tâche de projet : modifiable uniquement par le propriétaire du projet (titre, description, priorité, échéance).
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/TaskId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TaskInput' }
 *     responses:
 *       200:
 *         description: Tâche modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   delete:
 *     tags: [Tâches]
 *     summary: Supprimer une tâche
 *     description: |
 *       - Tâche personnelle : par son propriétaire.
 *       - Tâche de projet : par le propriétaire du projet, ou par l'auteur d'une suggestion encore en attente.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/TaskId' }]
 *     responses:
 *       204: { description: Tâche supprimée }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', taskController.getOne);
router.put('/:id', taskController.update);
router.delete('/:id', taskController.remove);

/**
 * @openapi
 * /api/tasks/{id}/status:
 *   patch:
 *     tags: [Tâches]
 *     summary: Accepter, refuser, cocher ou décocher une tâche
 *     description: Réservé à la personne qui réalise la tâche. Cocher (DONE) enregistre la date de fin.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/TaskId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/StatusInput' }
 *     responses:
 *       200:
 *         description: Statut modifié
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400:
 *         description: Statut invalide ou changement de statut impossible (ex. PROPOSED → DONE)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch('/:id/status', taskController.updateStatus);

/**
 * @openapi
 * /api/tasks/{id}/category:
 *   patch:
 *     tags: [Tâches]
 *     summary: Classer une tâche dans une de mes catégories
 *     description: Fonctionne aussi pour une tâche reçue d'un projet (chacun classe ses tâches avec ses propres catégories). Réservé à la personne qui réalise la tâche.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/TaskId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CategoryAssignInput' }
 *     responses:
 *       200:
 *         description: Catégorie modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Task' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.patch('/:id/category', taskController.updateCategory);

export default router;
