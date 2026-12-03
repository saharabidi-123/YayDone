# 🎉 YayDone

> *Coche-le, fête-le.* — Tick it. Yay it.

**YayDone** est une to-do list sans stress. Chaque utilisateur organise ses tâches
personnelles et professionnelles dans son propre espace. Il peut aussi, s'il le souhaite,
créer des **projets** et **proposer** des tâches à d'autres utilisateurs. Ceux-ci restent
libres de les **accepter ou de les refuser**. Le propriétaire du projet voit l'avancement
quand les tâches sont cochées.

Projet individuel réalisé dans le cadre du module **Développement Angular**.
Auteure : **Sahar Abidi**.

---

## ✨ Fonctionnalités (V1)

- Inscription et connexion (JWT)
- CRUD des tâches personnelles : titre, description, priorité, échéance
- Cocher ou décocher une tâche, filtrer par statut
- Compteur du jour : « 3 / 5 tâches terminées aujourd'hui »
- CRUD des projets
- Proposer une tâche à un utilisateur (par email), qui l'accepte ou la refuse
- Suivi de l'avancement d'un projet par son propriétaire

## 🧱 Stack technique

| Partie | Technologie |
|---|---|
| Frontend | Angular 22 (composants standalone, Signals, formulaires réactifs) |
| Backend | Node.js + Express |
| Base de données | PostgreSQL 16 |
| Documentation de l'API | OpenAPI 3 / Swagger UI |
| Conteneurisation | Docker, Docker Compose, Nginx |

## 📁 Structure du dépôt

```
abidi-sahar-yaydone/
├── README.md
├── docker-compose.yml
├── .env.example
├── frontend/       Application Angular + Dockerfile
├── backend/        API REST Express + Dockerfile
├── docs/           Cahier des charges, conception (UML), maquettes, captures
├── rapport/        Rapport du projet (PDF)
└── presentation/   Support de soutenance
```

## ⚙️ Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (moteur démarré)
- Git

## 🚀 Lancement

```bash
git clone https://github.com/Angluar-ICE4/abidi-sahar-yaydone.git
cd abidi-sahar-yaydone
cp .env.example .env        # facultatif : des valeurs par défaut sont prévues
docker compose up --build
```

## 🌐 URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| API REST | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/api-docs |

## 👤 Comptes de démonstration

*(à compléter : comptes créés automatiquement au démarrage de la base)*

## 📸 Swagger UI

*(capture à ajouter dans `docs/captures/swagger.png`)*

## 📚 Sources externes

- Documentation officielle Angular : https://angular.dev
- Documentation Express : https://expressjs.com
- swagger-jsdoc / swagger-ui-express
- Documentation Docker : https://docs.docker.com
- Assistant IA (Claude) utilisé comme aide à la conception et à la rédaction de code,
  relu et compris par l'auteure.
