# 🎉 YayDone

> *Get things done. Enjoy the little wins.* — Coche-le, fête-le.

**YayDone** est une to-do list sans stress, accompagnée d'un chat mascotte (« Yay ») qui
encourage l'utilisateur. Chacun organise ses tâches dans son propre espace. Les **projets**
sont facultatifs : le propriétaire **propose** des tâches par email, et chaque destinataire
reste libre de les **accepter ou de les refuser**. Les membres peuvent **suggérer** des idées,
que le propriétaire approuve (en choisissant qui s'en charge) ou refuse.

Projet individuel réalisé dans le cadre du module **Développement Angular**.
Auteure : **Sahar Abidi** — IGL3.

---

## ✨ Fonctionnalités (V1)

| Domaine | Fonctionnalités |
|---|---|
| Compte | Inscription, connexion (JWT), déconnexion, session conservée |
| Tâches | CRUD complet : titre, notes, priorité, échéance, label ; cocher / décocher (avec petite fête 🎉) ; filtres par statut, priorité et label |
| Today | Tableau de bord : progression du jour, « One thing that matters today » (tâche épinglée), tâches du jour et en retard, à venir, bilan de la semaine, message motivant |
| Labels | Catégories créées par l'utilisateur (nom + couleur), 1 par tâche — aucune catégorie imposée |
| Projets | CRUD des projets, proposition de tâches par email, suivi de l'avancement |
| Inbox | Propositions reçues : accepter ou refuser |
| Suggestions | Un membre suggère une tâche ; le propriétaire l'approuve (choix de la personne) ou la refuse |
| Focus | Minuteur Pomodoro 25 / 5 min, écran de pause, temps restant dans l'onglet |

## 🧱 Stack technique

| Partie | Technologie |
|---|---|
| Frontend | Angular 22 (standalone, zoneless, Signals, formulaires réactifs, lazy loading) |
| Backend | Node.js 24 + Express 5 |
| Base de données | PostgreSQL 16 |
| Documentation de l'API | OpenAPI 3 / Swagger UI |
| Tests | Vitest (`ng test`) |
| Conteneurisation | Docker, Docker Compose, Nginx |

## 📁 Structure du dépôt

```
abidi-sahar-yaydone/
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/       Application Angular + Dockerfile multi-stage + nginx.conf
│   └── src/app/
│       ├── core/       services, modèles, guards, interceptors, utilitaires
│       ├── shared/     composants réutilisables (chat, task-card…), pipe, validateurs
│       ├── layout/     cadre de l'application connectée (menu)
│       └── features/   pages (landing, auth, today, tasks, inbox, labels, projects, focus)
├── backend/        API REST Express + Dockerfile + script SQL d'initialisation
├── docs/           Cahier des charges, conception (UML), maquettes, captures
├── rapport/        Rapport du projet (PDF)
└── presentation/   Support de soutenance
```

## ⚙️ Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (moteur démarré)
- Git
- *(développement uniquement)* Node.js 24

## 🚀 Lancement

```bash
git clone https://github.com/Angluar-ICE4/abidi-sahar-yaydone.git
cd abidi-sahar-yaydone
cp .env.example .env        # facultatif : des valeurs par défaut sont prévues
docker compose up --build
```

Pour repartir d'une base propre (données de démonstration d'origine) :

```bash
docker compose down -v
docker compose up --build
```

## 🌐 URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| API REST | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/api-docs |

Le conteneur `frontend` (Nginx) relaie aussi `/api` vers l'API : l'application et l'API
partagent la même origine.

## 👤 Comptes de démonstration

Créés automatiquement au premier démarrage de la base (`backend/db/init.sql`).

Mot de passe de **tous** les comptes : `Demo1234!`

| Compte | Email | Situation à tester |
|---|---|---|
| Sahar | `sahar@yaydone.dev` | Propriétaire de « Site du club » (1 idée à valider, 1 proposition en attente) **et** membre de « Révisions examens » (1 tâche faite, 1 en cours, 1 idée suggérée) ; 1 proposition dans l'Inbox ; tâches perso en retard / aujourd'hui / à venir |
| Amine | `amine@yaydone.dev` | Membre uniquement (2 projets) : 2 propositions dans l'Inbox, 1 suggestion envoyée, 1 proposition refusée |
| Nour | `nour@yaydone.dev` | Propriétaire de « Révisions examens » : 1 idée de Sahar à approuver ou refuser, 2 propositions en attente, 1 refusée |
| Yassine | `yassine@yaydone.dev` | Usage 100 % personnel, sans projet : 3 labels, tâches en retard, du jour, à venir, et une semaine bien remplie (graphique) |
| Lina | `lina@yaydone.dev` | Compte neuf, totalement vide : écrans « état vide » |

Pour retrouver ces données d'origine : `docker compose down -v` puis `docker compose up --build`.

Sur la page de connexion, le bouton **Fill in** remplit le compte de Sahar.

## 🧪 Tests unitaires

```bash
cd frontend
npm install
npx ng test --watch=false
```

| Fichier | Ce qui est testé |
|---|---|
| `core/services/task.service.spec.ts` | Service : requêtes HTTP (HttpTestingController), signals dérivés, mise à jour optimiste et retour arrière |
| `shared/components/task-card/task-card.spec.ts` | Composant : affichage des entrées, émission des sorties, modes d'affichage |
| `shared/pipes/due-label.pipe.spec.ts` | Pipe personnalisé `dueLabel` |
| `shared/validators/validators.spec.ts` | Validateurs personnalisés |

## 🛠️ Développement (sans Docker pour le front)

```bash
docker compose up -d db api   # base + API
cd frontend
npm install
npm start                      # http://localhost:4200 (proxy /api → localhost:5000)
```

## 📸 Swagger UI

![Swagger UI](docs/captures/swagger.png)

## 🧭 Notions Angular mises en œuvre

| Notion | Où |
|---|---|
| Composants, `input()` / `output()` | `shared/components/task-card` (entrées : tâche, mode… ; sorties : toggle, remove, accept…) |
| Control flow `@if` / `@for` / `@switch` | tous les templates |
| Pipe personnalisé | `shared/pipes/due-label.pipe.ts` |
| Services + injection de dépendances | `core/services/*` (`inject()`) |
| Routage, paramètres de route, lazy loading | `app.routes.ts` (`tasks/:id`, `projects/:id` → `input()` grâce à `withComponentInputBinding`) |
| Formulaires réactifs + validateurs personnalisés | `features/tasks/task-form`, `features/auth/signup`, `shared/validators` |
| CRUD via HttpClient | tâches, labels, projets |
| Signals (`signal`, `computed`, `effect`) | état de toute l'application (`TaskService`…) |
| Guards (bonus) | `authGuard`, `guestGuard`, `projectOwnerGuard` |
| Interceptors (bonus) | `authInterceptor` (JWT), `errorInterceptor` (401, erreurs réseau) |

## 📚 Sources externes

- Documentation officielle Angular : https://angular.dev
- Documentation Express : https://expressjs.com
- swagger-jsdoc / swagger-ui-express
- Documentation Docker : https://docs.docker.com
- Polices : Bricolage Grotesque et DM Sans (Google Fonts, licence OFL), via Fontsource
- Le chat mascotte est un dessin SVG original réalisé pour le projet.
- Assistant IA (Claude) utilisé comme aide à la conception et à la rédaction de code,
  relu et compris par l'auteure.
