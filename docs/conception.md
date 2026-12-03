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
    R[routes<br/>URL + Swagger] --> M[middlewares<br/>auth JWT, validation]
    M --> C[controllers<br/>HTTP : req / res]
    C --> S[services<br/>règles métier]
    S --> DB[db<br/>requêtes SQL]
```

### Architecture du frontend

```
src/app/
├── core/        services (auth, tasks, projects), guards, interceptors, modèles
├── shared/      composants réutilisables (task-card…), pipes, validateurs
└── features/    pages : auth, tasks, proposals, projects
```

---

## 2. Diagramme de cas d'utilisation

```mermaid
flowchart LR
    V((Visiteur))
    U((Utilisateur))
    P((Propriétaire<br/>de projet))
    D((Destinataire))

    P -.->|est un| U
    D -.->|est un| U

    subgraph YayDone
        UC1([S'inscrire])
        UC2([Se connecter])
        UC3([Gérer ses tâches<br/>CRUD])
        UC4([Cocher une tâche])
        UC5([Filtrer ses tâches])
        UC6([Voir le compteur du jour])
        UC7([Gérer ses projets<br/>CRUD])
        UC8([Proposer une tâche])
        UC9([Suivre l'avancement<br/>d'un projet])
        UC10([Accepter / refuser<br/>une proposition])
        UC11([Se déconnecter])
    end

    V --> UC1
    V --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC6
    U --> UC7
    U --> UC11
    P --> UC8
    P --> UC9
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
        PROPOSED
        TODO
        DONE
        REFUSED
    }

    User "1" --> "0..*" Project : possède
    User "1" --> "0..*" Task : réalise
    User "1" --> "0..*" Task : crée
    Project "0..1" o-- "0..*" Task : contient
    Task --> Priority
    Task --> TaskStatus
```

- `isPersonal()` : vrai si la tâche n'appartient à aucun projet.
- `progress()` : pourcentage de tâches `DONE` parmi les tâches acceptées du projet
  (`TODO` + `DONE`).

---

## 4. Cycle de vie d'une tâche

```mermaid
stateDiagram-v2
    [*] --> TODO : tâche personnelle créée
    [*] --> PROPOSED : tâche proposée dans un projet
    PROPOSED --> TODO : le destinataire accepte
    PROPOSED --> REFUSED : le destinataire refuse
    TODO --> DONE : cochée
    DONE --> TODO : décochée
    REFUSED --> [*]
```

---

## 5. Scénario : proposer une tâche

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

---

## 6. Modèle de la base de données

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : "owner_id"
    USERS ||--o{ TASKS : "user_id (réalise)"
    USERS ||--o{ TASKS : "created_by (crée)"
    PROJECTS |o--o{ TASKS : "project_id"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        varchar password_hash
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
        varchar status "PROPOSED | TODO | DONE | REFUSED"
        timestamptz completed_at
        int user_id FK
        int project_id FK "NULL = personnelle"
        int created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
```

| Contrainte | Effet |
|---|---|
| `users.email UNIQUE` | Règle R9 |
| `projects.owner_id → users ON DELETE CASCADE` | Supprimer un compte supprime ses projets |
| `tasks.project_id → projects ON DELETE CASCADE` | Règle R6 |
| `CHECK (priority IN (...))`, `CHECK (status IN (...))` | Valeurs autorisées uniquement |

---

## 7. Endpoints de l'API

Toutes les routes sauf `/api/auth/*` exigent l'en-tête `Authorization: Bearer <token>`.

| Méthode | URL | Description | Réponses |
|---|---|---|---|
| POST | `/api/auth/register` | Créer un compte | 201, 400, 409 |
| POST | `/api/auth/login` | Se connecter, renvoie un JWT | 200, 400, 401 |
| GET | `/api/auth/me` | Utilisateur connecté | 200, 401 |
| GET | `/api/tasks?status=` | Mes tâches (hors propositions), filtre facultatif | 200, 401 |
| GET | `/api/tasks/proposals` | Mes propositions en attente | 200, 401 |
| GET | `/api/tasks/{id}` | Détail d'une tâche | 200, 401, 404 |
| POST | `/api/tasks` | Créer une tâche personnelle | 201, 400, 401 |
| PUT | `/api/tasks/{id}` | Modifier une tâche | 200, 400, 401, 403, 404 |
| PATCH | `/api/tasks/{id}/status` | Accepter / refuser / cocher / décocher | 200, 400, 401, 403, 404 |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche | 204, 401, 403, 404 |
| GET | `/api/projects` | Mes projets | 200, 401 |
| GET | `/api/projects/{id}` | Détail d'un projet, ses tâches et son avancement | 200, 401, 403, 404 |
| POST | `/api/projects` | Créer un projet | 201, 400, 401 |
| PUT | `/api/projects/{id}` | Modifier un projet | 200, 400, 401, 403, 404 |
| DELETE | `/api/projects/{id}` | Supprimer un projet | 204, 401, 403, 404 |
| POST | `/api/projects/{id}/tasks` | Proposer une tâche à un utilisateur (par email) | 201, 400, 401, 403, 404 |

### Droits sur une tâche

| Action | Tâche personnelle | Tâche de projet |
|---|---|---|
| Voir | destinataire | destinataire, propriétaire du projet |
| Modifier / supprimer | destinataire | propriétaire du projet (créateur) |
| Accepter / refuser | — | destinataire, si `PROPOSED` |
| Cocher / décocher | destinataire | destinataire, si `TODO` ou `DONE` |

---

## 8. Correspondance avec les exigences Angular

| Exigence | Réalisation prévue |
|---|---|
| Composants `@Input` / `@Output` | `task-card` (entrée : tâche ; sorties : `toggle`, `delete`, `accept`, `refuse`), `task-form`, `project-card` |
| Directives structurelles | `@for` sur les listes, `@if` pour états vides, chargement, filtres |
| Pipe personnalisé | `echeance` : « aujourd'hui », « demain », « en retard de 2 j » |
| Services + DI | `AuthService`, `TaskService`, `ProjectService` injectés avec `inject()` |
| Routage + paramètres | `/taches/:id`, `/taches/:id/modifier`, `/projets/:id` |
| Formulaires réactifs + validateur personnalisé | `futureDateValidator` (R8), `passwordMatchValidator` |
| HttpClient (CRUD) | Tâches et projets |
| Signals | État des listes dans les services, `computed()` : filtres, compteur du jour, avancement |
| Tests | `TaskService` (HTTP simulé), composant `task-card`, pipe `echeance` |
| Guards (bonus) | `authGuard` (pages privées), `guestGuard` (connexion / inscription), `projectOwnerGuard` (`/projets/:id/modifier`) |
| Interceptors (bonus) | `authInterceptor` (token), `errorInterceptor` (401 → connexion, messages d'erreur) |
