import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id: { type: integer, example: 1 }
 *         name: { type: string, example: Sahar }
 *         email: { type: string, format: email, example: sahar@yaydone.dev }
 *         createdAt: { type: string, format: date-time }
 *     RegisterInput:
 *       type: object
 *       required: [name, email, password]
 *       properties:
 *         name: { type: string, minLength: 2, maxLength: 100, example: Nour }
 *         email: { type: string, format: email, example: nour@yaydone.dev }
 *         password: { type: string, format: password, minLength: 8, example: MotDePasse123 }
 *     LoginInput:
 *       type: object
 *       required: [email, password]
 *       properties:
 *         email: { type: string, format: email, example: sahar@yaydone.dev }
 *         password: { type: string, format: password, example: Demo1234! }
 *     AuthResponse:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *           description: Jeton JWT à envoyer dans l'en-tête Authorization (Bearer)
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user: { $ref: '#/components/schemas/User' }
 */

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte
 *     description: Crée un utilisateur et renvoie directement un jeton JWT (l'utilisateur est connecté).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterInput' }
 *     responses:
 *       201:
 *         description: Compte créé
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409:
 *         description: Un compte existe déjà avec cet email
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/register', authController.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Se connecter
 *     description: Vérifie l'email et le mot de passe et renvoie un jeton JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginInput' }
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401:
 *         description: Email ou mot de passe incorrect
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Utilisateur connecté
 *     description: Renvoie le profil de l'utilisateur correspondant au jeton envoyé.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil de l'utilisateur
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
router.get('/me', requireAuth, authController.me);

export default router;
