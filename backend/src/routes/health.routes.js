import { Router } from 'express';
import { query } from '../config/db.js';

const router = Router();

/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [Santé]
 *     summary: Vérifie que l'API et la base de données répondent
 *     description: Route publique, utilisée pour tester rapidement le déploiement.
 *     responses:
 *       200:
 *         description: API et base de données opérationnelles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status: { type: string, example: ok }
 *                 database: { type: string, example: ok }
 *       500:
 *         description: La base de données ne répond pas
 */
router.get('/', async (req, res) => {
  await query('SELECT 1');
  res.json({ status: 'ok', database: 'ok' });
});

export default router;
