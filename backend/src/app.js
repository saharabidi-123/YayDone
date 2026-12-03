// Construction de l'application Express : middlewares, documentation, routes, erreurs.
// Séparé de server.js pour pouvoir réutiliser l'app (par ex. dans des tests).
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { swaggerSpec } from './config/swagger.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import taskRoutes from './routes/task.routes.js';
import projectRoutes from './routes/project.routes.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';

export const app = express();

// --- Middlewares globaux ---
app.use(cors({ origin: env.corsOrigin })); // autorise le frontend Angular à appeler l'API
app.use(express.json()); // lit le corps JSON des requêtes dans req.body

// --- Documentation Swagger ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'YayDone API' }));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// --- Routes ---
app.get('/', (req, res) => res.redirect('/api-docs'));
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/projects', projectRoutes);

// --- Erreurs (toujours en dernier) ---
app.use(notFound);
app.use(errorHandler);
