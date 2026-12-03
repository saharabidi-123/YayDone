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
| F10 | Filtrer ses tâches : par statut (à faire, terminées), par priorité, par catégorie. |
| F11 | Voir le compteur du jour : tâches terminées aujourd'hui / tâches du jour (échéance aujourd'hui ou terminées aujourd'hui). |

#### Catégories
Aucune catégorie n'est imposée : chaque utilisateur crée les siennes, pour éviter l'effet
« il faudrait que je remplisse toutes ces cases ».

| ID | Besoin |
|---|---|
| F17 | Créer, consulter, modifier et supprimer ses catégories (nom, couleur). |
| F18 | Ranger une tâche dans une de ses catégories (0 ou 1 par tâche), y compris une tâche reçue d'un projet. |

#### Projets (optionnel pour l'utilisateur)
| ID | Besoin |
|---|---|
| F12 | Créer, consulter, modifier et supprimer un projet (nom, description). |
| F13 | Le propriétaire propose une tâche à un utilisateur, identifié par son email. |
| F14 | Le destinataire voit ses propositions en attente. |
| F15 | Le destinataire accepte (la tâche rejoint sa to-do list) ou refuse la proposition. |
| F16 | Le propriétaire voit les tâches du projet, leur statut et le pourcentage d'avancement. |
| F19 | Un **membre** du projet suggère une nouvelle tâche. |
| F20 | Le propriétaire accepte la suggestion en choisissant la personne qui la réalisera (qui doit à son tour l'accepter), ou la refuse. |

### 4.2 Version 2 (si le temps le permet)

| ID | Besoin |
|---|---|
| F21 | Animation « Yay ! » lorsqu'une tâche est cochée |
| F22 | Minuteur de concentration (focus) lié à une tâche |
| F23 | Objectif du jour personnalisable |
| F24 | Série de jours consécutifs où l'objectif est atteint |
| F25 | Fil d'activité récente sur la page d'un projet |
| F26 | Recherche par titre, pagination des listes |

## 5. Règles de gestion

| ID | Règle |
|---|---|
| R1 | Un utilisateur ne voit que ses propres tâches, plus les tâches des projets dont il est propriétaire. |
| R2 | Une tâche sans projet est une **tâche personnelle**. |
| R3 | Une tâche proposée a le statut `PROPOSED` ; elle n'apparaît dans la to-do list qu'après acceptation (statut `TODO`). |
| R4 | Une proposition refusée passe au statut `REFUSED` ; elle reste visible par le propriétaire du projet. |
| R5 | Seul le **propriétaire** d'un projet peut le modifier, le supprimer ou y proposer des tâches. |
| R6 | La suppression d'un projet supprime les tâches qui lui sont rattachées. |
| R7 | Seul le **destinataire** d'une tâche peut la cocher comme terminée. |
| R8 | L'échéance d'une nouvelle tâche ne peut pas être dans le passé. |
| R9 | L'email d'un utilisateur est unique. |
| R10 | Le propriétaire ne voit que l'état d'avancement des tâches (pas le temps passé). |
| R11 | Seul le titre est obligatoire (3 à 150 caractères) ; priorité par défaut : moyenne ; description de 1000 caractères au plus. |
| R12 | Une échéance passée est refusée à la création, mais acceptée à la modification (corriger une tâche en retard). |
| R13 | Une tâche terminée peut être décochée : elle revient « à faire » et sa date de fin est effacée. |
| R14 | Chaque utilisateur a ses propres catégories ; deux catégories d'un même utilisateur ne peuvent pas avoir le même nom. Supprimer une catégorie conserve ses tâches, sans catégorie. |
| R15 | La catégorie d'une tâche appartient à la personne qui la réalise. |
| R16 | Est **membre** d'un projet toute personne ayant au moins une tâche acceptée dans ce projet. Un membre voit le projet en lecture seule. |
| R17 | Une suggestion (statut `SUGGESTED`) n'a pas encore de destinataire ; seul le propriétaire du projet peut l'accepter (en choisissant le destinataire) ou la refuser. L'auteur peut la retirer tant qu'elle est en attente. |
| R18 | Le propriétaire peut se proposer une tâche à lui-même : elle est alors acceptée directement. |
| R19 | Proposer une tâche à un email sans compte renvoie une erreur « utilisateur introuvable ». |
| R20 | Sur une tâche de projet, le propriétaire modifie le contenu ; le destinataire seul change le statut et la catégorie. |
| R21 | L'avancement d'un projet = tâches terminées / tâches acceptées (à faire + terminées). |
| R22 | Une ressource à laquelle l'utilisateur n'a pas accès est signalée comme introuvable (404), pour ne pas révéler son existence ; 403 est réservé aux actions interdites sur une ressource visible. |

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
