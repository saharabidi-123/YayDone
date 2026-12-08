# YayDone — frontend Angular

Voir le [README principal](../README.md) pour le lancement complet avec Docker.

```bash
npm install
npm start                    # serveur de développement : http://localhost:4200
npx ng build                 # build de production → dist/yaydone/browser
npx ng test --watch=false    # tests unitaires (Vitest)
```

En développement, `proxy.conf.json` redirige `/api` vers l'API sur `http://localhost:5000`.
En production (Docker), c'est Nginx (`nginx.conf`) qui s'en charge.
