import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(requireAuth); // toutes les routes des catégories exigent d'être connecté

/**
 * @openapi
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 2 }
 *         name: { type: string, example: Sport }
 *         color: { type: string, example: '#22C55E' }
 *         taskCount: { type: integer, description: Nombre de tâches dans cette catégorie, example: 4 }
 *         createdAt: { type: string, format: date-time }
 *     CategoryInput:
 *       type: object
 *       required: [name]
 *       properties:
 *         name: { type: string, minLength: 2, maxLength: 50, example: Sport }
 *         color:
 *           type: string
 *           pattern: '^#[0-9A-Fa-f]{6}$'
 *           description: Couleur hexadécimale (par défaut #7C3AED)
 *           example: '#22C55E'
 *   parameters:
 *     CategoryId:
 *       in: path
 *       name: id
 *       required: true
 *       description: Identifiant de la catégorie
 *       schema: { type: integer, example: 2 }
 */

/**
 * @openapi
 * /api/categories:
 *   get:
 *     tags: [Catégories]
 *     summary: Lister mes catégories
 *     description: Renvoie les catégories créées par l'utilisateur connecté, triées par nom, avec le nombre de tâches de chacune.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Liste des catégories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Category' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Catégories]
 *     summary: Créer une catégorie
 *     description: Le nom doit être unique parmi les catégories de l'utilisateur (sans tenir compte des majuscules).
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CategoryInput' }
 *     responses:
 *       201:
 *         description: Catégorie créée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Category' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       409:
 *         description: Une catégorie porte déjà ce nom
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/', categoryController.list);
router.post('/', categoryController.create);

/**
 * @openapi
 * /api/categories/{id}:
 *   get:
 *     tags: [Catégories]
 *     summary: Détail d'une catégorie
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/CategoryId' }]
 *     responses:
 *       200:
 *         description: La catégorie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Category' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   put:
 *     tags: [Catégories]
 *     summary: Modifier une catégorie
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/CategoryId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CategoryInput' }
 *     responses:
 *       200:
 *         description: Catégorie modifiée
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Category' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409:
 *         description: Une catégorie porte déjà ce nom
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *   delete:
 *     tags: [Catégories]
 *     summary: Supprimer une catégorie
 *     description: Les tâches de cette catégorie sont conservées et deviennent « sans catégorie ».
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/CategoryId' }]
 *     responses:
 *       204: { description: Catégorie supprimée }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/:id', categoryController.getOne);
router.put('/:id', categoryController.update);
router.delete('/:id', categoryController.remove);

export default router;
