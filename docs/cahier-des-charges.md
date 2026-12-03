# Cahier des charges — YayDone

> *Coche-le, fête-le.*

**Auteure :** Sahar Abidi
**Module :** Développement Angular
**Version :** 1.0

---

## 1. Contexte

Les applications de gestion de tâches en entreprise sont souvent pensées pour le
**contrôle** : un responsable assigne, surveille et évalue. Elles peuvent devenir une
source de stress pour les personnes qui réalisent le travail.

**YayDone** prend le parti inverse : l'application est d'abord **l'espace personnel du
travailleur**. Chacun y organise ses tâches professionnelles comme personnelles, à son
rythme. La collaboration est une **option** : un utilisateur peut créer un projet et
**proposer** des tâches à d'autres, qui restent libres de les accepter ou de les refuser.

## 2. Objectifs

| # | Objectif |
|---|---|
| O1 | Permettre à chaque utilisateur de gérer ses tâches de façon autonome, sans dépendre de personne |
| O2 | Rendre la progression visible et motivante (compteur du jour, tâches cochées) |
| O3 | Permettre une collaboration légère : proposer des tâches au sein d'un projet |
| O4 | Respecter le libre choix : une tâche proposée n'est ajoutée qu'après acceptation |
| O5 | Informer le propriétaire d'un projet de l'avancement, sans surveillance du temps de travail |

## 3. Acteurs

| Acteur | Description |
|---|---|
| **Visiteur** | Personne non connectée. Peut seulement s'inscrire ou se connecter. |
| **Utilisateur** | Personne connectée. Gère ses tâches, ses projets et ses propositions. |
| **Propriétaire de projet** | Utilisateur qui a créé un projet. Ce n'est pas un rôle fixe : tout utilisateur devient propriétaire des projets qu'il crée. |
| **Destinataire** | Utilisateur à qui une tâche est proposée. |

## 4. Besoins fonctionnels

### 4.1 Version 1 (périmètre livré)

#### Authentification
| ID | Besoin |
|---|---|
| F1 | Le visiteur peut créer un compte (nom, email, mot de passe). |
| F2 | Le visiteur peut se connecter avec son email et son mot de passe. |
| F3 | L'utilisateur peut se déconnecter. |

#### Tâches personnelles
| ID | Besoin |
|---|---|
| F4 | Créer une tâche : titre, description, priorité (basse, moyenne, haute), échéance. |
| F5 | Consulter la liste de ses tâches. |
| F6 | Consulter le détail d'une tâche. |
| F7 | Modifier une tâche. |
| F8 | Supprimer une tâche. |
| F9 | Cocher / décocher une tâche comme terminée. |
| F10 | Filtrer ses tâches : à faire, terminées, toutes. |
| F11 | Voir le compteur du jour : tâches terminées aujourd'hui / tâches du jour. |

#### Projets (optionnel pour l'utilisateur)
| ID | Besoin |
|---|---|
| F12 | Créer, consulter, modifier et supprimer un projet (nom, description). |
| F13 | Le propriétaire propose une tâche à un utilisateur, identifié par son email. |
| F14 | Le destinataire voit ses propositions en attente. |
| F15 | Le destinataire accepte (la tâche rejoint sa to-do list) ou refuse la proposition. |
| F16 | Le propriétaire voit les tâches du projet, leur statut et le pourcentage d'avancement. |

### 4.2 Version 2 (si le temps le permet)

| ID | Besoin |
|---|---|
| F17 | Catégories de tâches (travail, perso, sport, apprentissage) avec couleurs |
| F18 | Animation « Yay ! » lorsqu'une tâche est cochée |
| F19 | Minuteur de concentration (focus) lié à une tâche |
| F20 | Objectif du jour personnalisable |
| F21 | Série de jours consécutifs où l'objectif est atteint |
| F22 | Fil d'activité récente sur la page d'un projet |

## 5. Règles de gestion

| ID | Règle |
|---|---|
| R1 | Un utilisateur ne voit et ne modifie que **ses propres** tâches. |
| R2 | Une tâche sans projet est une **tâche personnelle**. |
| R3 | Une tâche proposée a le statut `PROPOSED` ; elle n'apparaît dans la to-do list qu'après acceptation (statut `TODO`). |
| R4 | Une proposition refusée passe au statut `REFUSED` ; elle reste visible par le propriétaire du projet. |
| R5 | Seul le **propriétaire** d'un projet peut le modifier, le supprimer ou y proposer des tâches. |
| R6 | La suppression d'un projet supprime les tâches qui lui sont rattachées. |
| R7 | Seul le **destinataire** d'une tâche peut la cocher comme terminée. |
| R8 | L'échéance d'une nouvelle tâche ne peut pas être dans le passé. |
| R9 | L'email d'un utilisateur est unique. |
| R10 | Le propriétaire ne voit que l'état d'avancement des tâches (pas le temps passé). |

## 6. Besoins non fonctionnels

| Catégorie | Exigence |
|---|---|
| Sécurité | Mots de passe hachés (bcrypt) ; authentification par jeton JWT ; aucun secret dans le dépôt |
| Ergonomie | Interface simple, responsive, messages d'erreur clairs |
| Documentation | API documentée avec OpenAPI / Swagger UI sur `/api-docs` |
| Portabilité | Lancement complet avec `docker compose up --build` |
| Qualité | Architecture en couches, tests unitaires (service et composant) |
| Maintenabilité | Git : une branche par fonctionnalité, commits clairs, pull requests |

## 7. Contraintes techniques

| Élément | Choix |
|---|---|
| Frontend | Angular 22 : composants standalone, Signals, formulaires réactifs, HttpClient, guards, interceptors |
| Backend | Node.js + Express, API REST |
| Base de données | PostgreSQL 16 |
| Documentation | swagger-jsdoc + swagger-ui-express |
| Déploiement | Docker (frontend : build Node puis Nginx ; API ; base de données), Docker Compose |
| Suivi | GitHub Projects (Kanban), Issues, Pull Requests |

## 8. Livrables

- Dépôt GitHub `abidi-sahar-yaydone` complet
- Application lancée avec `docker compose up --build`
- Documentation Swagger UI
- Rapport PDF et support de présentation
- Soutenance avec démonstration

## 9. Hors périmètre

Notifications en temps réel, application mobile, gestion fine des membres d'un projet,
statistiques avancées, export des données.
