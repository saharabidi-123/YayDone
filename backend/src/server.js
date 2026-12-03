// Point d'entrée : attend la base de données puis démarre le serveur HTTP.
import { app } from './app.js';
import { env } from './config/env.js';
import { waitForDb } from './config/db.js';

await waitForDb();

app.listen(env.port, () => {
  console.log(`🚀 API YayDone sur http://localhost:${env.port}`);
  console.log(`📚 Swagger UI sur http://localhost:${env.port}/api-docs`);
});
