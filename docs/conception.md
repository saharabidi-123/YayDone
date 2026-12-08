# Conception — YayDone

Les diagrammes sont écrits en **Mermaid** : GitHub et VS Code (extension
*Markdown Preview Mermaid Support*) les affichent directement.

---

## 1. Architecture générale

```mermaid
flowchart LR
    U([Navigateur]) -->|http://localhost:4200| F
    subgraph Docker Compose
        F[frontend<br/>Nginx + Angular] -->|/api → proxy| A[api<br/>Node.js / Express]
        A -->|SQL| D[(db<br/>PostgreSQL)]
    end
    U -.->|http://localhost:5000/api-docs| A
```

- **frontend** : application Angular compilée, servie par Nginx. Nginx redirige les
  requêtes `/api/...` vers l'API : le navigateur ne parle qu'à une seule origine.
- **api** : API REST Express, documentée par Swagger, sécurisée par JWT.
- **db** : PostgreSQL ; les tables et les comptes de démonstration sont créés au premier
  démarrage par `init.sql`.

### Architecture en couches de l'API

```mermaid
flowchart LR
    R[routes<br/>URL + Swagger] --> M[middlewares<br/>auth JWT]
    M --> C[controllers<br/>validation, codes HTTP]
    C --> S[services<br/>règles métier, droits]
    S --> DB[db<br/>requêtes SQL]
```

### Architecture du frontend

```
src/app/
├── core/        services (auth, tasks, categories, projects), guards, interceptors, modèles
├── shared/      composants réutilisables (task-card…), pipes, validateurs
└── features/    pages : auth, tasks, categories, proposals, projects
```

---

## 2. Diagramme de cas d'utilisation

```mermaid
flowchart LR
    V((Visiteur))
    U((Utilisateur))
    P((Propriétaire<br/>de projet))
    M((Membre<br/>de projet))
    D((Destinataire))

    P -.->|est un| U
    M -.->|est un| U
    D -.->|est un| U

    subgraph YayDone
        UC1([S'inscrire])
        UC2([Se connecter])
        UC3([Gérer ses tâches<br/>CRUD])
        UC4([Cocher / décocher<br/>une tâche])
        UC5([Filtrer ses tâches])
        UC6([Voir le compteur du jour])
        UC12([Gérer ses catégories<br/>CRUD])
        UC13([Classer une tâche<br/>dans une catégorie])
        UC7([Gérer ses projets<br/>CRUD])
        UC8([Proposer une tâche])
        UC9([Suivre l'avancement<br/>d'un projet])
        UC14([Accepter / refuser<br/>une suggestion])
        UC15([Suggérer une tâche])
        UC10([Accepter / refuser<br/>une proposition])
        UC11([Se déconnecter])
    end

    V --> UC1
    V --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC6
    U --> UC12
    U --> UC13
    U --> UC7
    U --> UC11
    P --> UC8
    P --> UC9
    P --> UC14
    M --> UC15
    M --> UC9
    D --> UC10
```

---

## 3. Diagramme de classes

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        -string passwordHash
        +Date createdAt
    }

    class Category {
        +int id
        +string name
        +string color
        +Date createdAt
    }

    class Project {
        +int id
        +string name
        +string description
        +Date createdAt
        +Date updatedAt
        +progress() int
    }

    class Task {
        +int id
        +string title
        +string description
        +Priority priority
        +Date dueDate
        +TaskStatus status
        +Date completedAt
        +Date createdAt
        +Date updatedAt
        +isPersonal() bool
    }

    class Priority {
        <<enumeration>>
        LOW
        MEDIUM
        HIGH
    }

    class TaskStatus {
        <<enumeration>>
        SUGGESTED
        PROPOSED
        TODO
        DONE
        REFUSED
    }

    User "1" --> "0..*" Category : crée
    User "1" --> "0..*" Project : possède
    User "0..1" --> "0..*" Task : réalise
    User "1" --> "0..*" Task : crée
    Project "0..1" o-- "0..*" Task : contient
    Category "0..1" --> "0..*" Task : classe
    Task --> Priority
    Task --> TaskStatus
```

- `isPersonal()` : vrai si la tâche n'appartient à aucun projet.
- `progress()` : pourcentage de tâches `DONE` parmi les tâches acceptées du projet
  (`TODO` + `DONE`).
- Une tâche `SUGGESTED` n'a pas encore de personne qui la réalise (`0..1`).

---

## 4. Cycle de vie d'une tâche

```mermaid
stateDiagram-v2
    [*] --> TODO : tâche personnelle créée
    [*] --> PROPOSED : le propriétaire propose une tâche
    [*] --> TODO : le propriétaire se l'attribue
    [*] --> SUGGESTED : un membre suggère une tâche
    SUGGESTED --> PROPOSED : le propriétaire accepte<br/>et choisit le destinataire
    SUGGESTED --> REFUSED : le propriétaire refuse
    PROPOSED --> TODO : le destinataire accepte
    PROPOSED --> REFUSED : le destinataire refuse
    TODO --> DONE : cochée
    DONE --> TODO : décochée
    REFUSED --> [*]
```

---

## 5. Scénarios

### 5.1 Proposer une tâche

```mermaid
sequenceDiagram
    actor P as Propriétaire
    participant F as Frontend Angular
    participant A as API
    participant DB as PostgreSQL
    actor S as Destinataire

    P->>F: Remplit « Proposer une tâche » (email de S)
    F->>A: POST /api/projects/{id}/tasks
    A->>DB: Vérifie que P est propriétaire, cherche S par email
    A->>DB: INSERT task (status = PROPOSED, user_id = S)
    A-->>F: 201 Created
    S->>F: Ouvre « Propositions »
    F->>A: GET /api/tasks/proposals
    A-->>F: Liste des tâches PROPOSED de S
    S->>F: Clique « Accepter »
    F->>A: PATCH /api/tasks/{id}/status { status: TODO }
    A->>DB: UPDATE task SET status = TODO
    A-->>F: 200 OK — la tâche rejoint la to-do list de S
    S->>F: Coche la tâche
    F->>A: PATCH /api/tasks/{id}/status { status: DONE }
    A-->>F: 200 OK
    P->>F: Ouvre la page du projet → avancement mis à jour
```

### 5.2 Suggérer une tâche (membre → propriétaire → destinataire)

```mermaid
sequenceDiagram
    actor M as Membre
    participant A as API
    actor P as Propriétaire
    actor S as Destinataire

    M->>A: POST /api/projects/{id}/suggestions
    A-->>M: 201 — tâche SUGGESTED (sans destinataire)
    P->>A: GET /api/projects/{id} (voit les suggestions)
    alt Le propriétaire accepte
        P->>A: POST /api/projects/{id}/suggestions/{taskId}/approve { email de S }
        A-->>P: 200 — tâche PROPOSED pour S (TODO si S = P)
        S->>A: PATCH /api/tasks/{id}/status { TODO }
    else Le propriétaire refuse
        P->>A: POST /api/projects/{id}/suggestions/{taskId}/reject
        A-->>P: 200 — tâche REFUSED
    end
```

---

## 6. Modèle de la base de données

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : "user_id"
    USERS ||--o{ PROJECTS : "owner_id"
    USERS |o--o{ TASKS : "user_id (réalise)"
    USERS ||--o{ TASKS : "created_by (crée)"
    PROJECTS |o--o{ TASKS : "project_id"
    CATEGORIES |o--o{ TASKS : "category_id"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamptz created_at
    }
    CATEGORIES {
        serial id PK
        varchar name "unique par utilisateur"
        varchar color "#RRGGBB"
        int user_id FK
        timestamptz created_at
    }
    PROJECTS {
        serial id PK
        varchar name
        text description
        int owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    TASKS {
        serial id PK
        varchar title
        text description
        varchar priority "LOW | MEDIUM | HIGH"
        date due_date
        varchar status "SUGGESTED | PROPOSED | TODO | DONE | REFUSED"
        timestamptz completed_at
        int user_id FK "NULL si SUGGESTED"
        int project_id FK "NULL = personnelle"
        int category_id FK
        int created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
```

| Contrainte | Effet |
|---|---|
| `users.email UNIQUE` | Règle R9 |
| Index unique `(user_id, LOWER(name))` sur `categories` | Règle R14 : pas deux catégories du même nom |
| `projects.owner_id → users ON DELETE CASCADE` | Supprimer un compte supprime ses projets |
| `tasks.project_id → projects ON DELETE CASCADE` | Règle R6 |
| `tasks.category_id → categories ON DELETE SET NULL` | Règle R14 : les tâches restent, sans catégorie |
| `CHECK (status = 'SUGGESTED' OR user_id IS NOT NULL)` | Seule une suggestion peut ne pas avoir de destinataire |
| `CHECK` sur `priority`, `status`, `color` | Valeurs autorisées uniquement |

---

## 7. Endpoints de l'API

Toutes les routes sauf `/api/auth/register`, `/api/auth/login` et `/api/health` exigent
l'en-tête `Authorization: Bearer <token>`.

| Méthode | URL | Description | Réponses |
|---|---|---|---|
| GET | `/api/health` | État de l'API et de la base | 200, 500 |
| POST | `/api/auth/register` | Créer un compte | 201, 400, 409 |
| POST | `/api/auth/login` | Se connecter, renvoie un JWT | 200, 400, 401 |
| GET | `/api/auth/me` | Utilisateur connecté | 200, 401, 404 |
| GET | `/api/categories` | Mes catégories (avec nombre de tâches) | 200, 401 |
| GET | `/api/categories/{id}` | Détail d'une catégorie | 200, 401, 404 |
| POST | `/api/categories` | Créer une catégorie | 201, 400, 401, 409 |
| PUT | `/api/categories/{id}` | Modifier une catégorie | 200, 400, 401, 404, 409 |
| DELETE | `/api/categories/{id}` | Supprimer une catégorie | 204, 401, 404 |
| GET | `/api/tasks?status=&priority=&categoryId=` | Ma to-do list (TODO et DONE) | 200, 400, 401 |
| GET | `/api/tasks/proposals` | Mes propositions en attente | 200, 401 |
| GET | `/api/tasks/{id}` | Détail d'une tâche | 200, 401, 404 |
| POST | `/api/tasks` | Créer une tâche personnelle | 201, 400, 401 |
| PUT | `/api/tasks/{id}` | Modifier une tâche | 200, 400, 401, 403, 404 |
| PATCH | `/api/tasks/{id}/status` | Accepter / refuser / cocher / décocher | 200, 400, 401, 403, 404 |
| PATCH | `/api/tasks/{id}/category` | Classer une tâche dans une de mes catégories | 200, 400, 401, 403, 404 |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche | 204, 401, 403, 404 |
| GET | `/api/projects` | Mes projets (propriétaire ou membre) | 200, 401 |
| GET | `/api/projects/{id}` | Détail, tâches, suggestions et avancement | 200, 401, 404 |
| POST | `/api/projects` | Créer un projet | 201, 400, 401 |
| PUT | `/api/projects/{id}` | Modifier un projet | 200, 400, 401, 403, 404 |
| DELETE | `/api/projects/{id}` | Supprimer un projet et ses tâches | 204, 401, 403, 404 |
| POST | `/api/projects/{id}/tasks` | Proposer une tâche à un utilisateur (par email) | 201, 400, 401, 403, 404 |
| POST | `/api/projects/{id}/suggestions` | Suggérer une tâche (membre) | 201, 400, 401, 404 |
| POST | `/api/projects/{id}/suggestions/{taskId}/approve` | Accepter une suggestion et choisir le destinataire | 200, 400, 401, 403, 404 |
| POST | `/api/projects/{id}/suggestions/{taskId}/reject` | Refuser une suggestion | 200, 401, 403, 404 |

### Droits sur une tâche

| Action | Tâche personnelle | Tâche de projet |
|---|---|---|
| Voir | celui qui la réalise | celui qui la réalise, propriétaire du projet, auteur d'une suggestion |
| Modifier le contenu | celui qui la réalise | propriétaire du projet |
| Supprimer | celui qui la réalise | propriétaire du projet ; auteur d'une suggestion en attente |
| Accepter / refuser | — | destinataire, si `PROPOSED` |
| Cocher / décocher | celui qui la réalise | destinataire, si `TODO` ou `DONE` |
| Choisir la catégorie | celui qui la réalise | destinataire, si `TODO` ou `DONE` |

---

## 8. Correspondance avec les exigences Angular

| Exigence | Réalisation |
|---|---|
| Composants `@Input` / `@Output` | `task-card` (entrées : `task`, `mode`, `pinned`… ; sorties : `toggle`, `remove`, `pin`, `accept`, `decline`), `cat` (`mood`, `size`), `progress-ring`, `empty-state` |
| Directives structurelles | `@for` sur les listes, `@if` pour états vides, chargement, filtres |
| Pipe personnalisé | `dueLabel` : « Today », « Tomorrow », « In 3 days », « 2 days late » |
| Services + DI | `AuthService`, `TaskService`, `CategoryService`, `ProjectService` injectés avec `inject()` |
| Routage + paramètres | `/tasks/:id`, `/tasks/:id/edit`, `/projects/:id`, `/projects/:id/edit` (paramètre reçu dans un `input()`), pages chargées en lazy loading |
| Formulaires réactifs + validateur personnalisé | `futureDateValidator` (R12), `matchFieldsValidator` (confirmation du mot de passe), `notBlankValidator` |
| HttpClient (CRUD) | Tâches, catégories et projets |
| Signals | État des listes dans les services, `computed()` : filtres, compteur du jour, avancement |
| Tests | Vitest : `TaskService` (HTTP simulé), composant `task-card`, pipe `dueLabel`, validateurs |
| Guards (bonus) | `authGuard` (pages privées), `guestGuard` (connexion / inscription), `projectOwnerGuard` (`/projects/:id/edit`) |
| Interceptors (bonus) | `authInterceptor` (token), `errorInterceptor` (401 → connexion, messages d'erreur) |
