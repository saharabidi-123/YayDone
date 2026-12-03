-- =====================================================================
-- YayDone — création du schéma et des données de démonstration.
-- Exécuté automatiquement par l'image PostgreSQL au PREMIER démarrage
-- (fichier monté dans /docker-entrypoint-initdb.d/).
-- Pour le rejouer : docker compose down -v  puis  docker compose up --build
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Catégories créées librement par chaque utilisateur (aucune n'est imposée)
CREATE TABLE IF NOT EXISTS categories (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(50) NOT NULL,
    color      VARCHAR(7)  NOT NULL DEFAULT '#7C3AED' CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Un même utilisateur ne peut pas avoir deux catégories du même nom (casse ignorée)
CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_user_name ON categories (user_id, LOWER(name));

CREATE TABLE IF NOT EXISTS projects (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    owner_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Statuts :
--   SUGGESTED : idée proposée par un membre, en attente du propriétaire du projet
--   PROPOSED  : tâche proposée à un utilisateur, en attente de son acceptation
--   TODO      : dans la to-do list (tâche personnelle ou proposition acceptée)
--   DONE      : terminée
--   REFUSED   : proposition ou suggestion refusée
CREATE TABLE IF NOT EXISTS tasks (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(150) NOT NULL,
    description  TEXT,
    priority     VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM'
                 CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    due_date     DATE,
    status       VARCHAR(10)  NOT NULL DEFAULT 'TODO'
                 CHECK (status IN ('SUGGESTED', 'PROPOSED', 'TODO', 'DONE', 'REFUSED')),
    completed_at TIMESTAMPTZ,
    user_id      INTEGER      REFERENCES users(id) ON DELETE CASCADE,          -- qui réalise (NULL si SUGGESTED)
    project_id   INTEGER      REFERENCES projects(id) ON DELETE CASCADE,       -- NULL = tâche personnelle
    category_id  INTEGER      REFERENCES categories(id) ON DELETE SET NULL,    -- catégorie de celui qui réalise
    created_by   INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- qui a créé
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    -- Seule une suggestion (en attente ou refusée) peut ne pas avoir de destinataire
    CONSTRAINT chk_tasks_assignee CHECK (status IN ('SUGGESTED', 'REFUSED') OR user_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_tasks_user     ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project  ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category_id);

-- ---------------------------------------------------------------------
-- Données de démonstration
-- Mot de passe des deux comptes : Demo1234!  (haché avec bcrypt)
-- ---------------------------------------------------------------------
INSERT INTO users (name, email, password_hash) VALUES
  ('Sahar', 'sahar@yaydone.dev', '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),  -- id 1
  ('Amine', 'amine@yaydone.dev', '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK');  -- id 2

INSERT INTO categories (name, color, user_id) VALUES
  ('Études',  '#6366F1', 1),  -- id 1
  ('Sport',   '#22C55E', 1),  -- id 2
  ('Lecture', '#F59E0B', 1),  -- id 3
  ('Design',  '#EC4899', 2);  -- id 4

-- Tâches personnelles de Sahar
INSERT INTO tasks (title, description, priority, due_date, status, completed_at, category_id, user_id, created_by) VALUES
  ('Préparer la soutenance', 'Slides + répétition de la démo', 'HIGH',   CURRENT_DATE + 1, 'TODO', NULL,  1, 1, 1),
  ('Séance de sport',        '30 min de course',                'LOW',    CURRENT_DATE,     'DONE', NOW(), 2, 1, 1),
  ('Lire un chapitre',       NULL,                              'MEDIUM', CURRENT_DATE,     'TODO', NULL,  3, 1, 1);

-- Projet de Sahar
INSERT INTO projects (name, description, owner_id) VALUES
  ('Site du club', 'Refonte du site web du club informatique', 1);  -- id 1

-- Tâches du projet : une acceptée par Amine (il devient membre), une proposée,
-- et une suggestion d'Amine en attente de validation par Sahar.
INSERT INTO tasks (title, description, priority, due_date, status, category_id, user_id, project_id, created_by) VALUES
  ('Maquette page d''accueil',      'Proposer 2 variantes',            'HIGH',   CURRENT_DATE + 3, 'TODO',      4,    2,    1, 1),
  ('Rédiger la page « À propos »',  NULL,                              'MEDIUM', CURRENT_DATE + 5, 'PROPOSED',  NULL, 2,    1, 1),
  ('Ajouter un mode sombre',        'Idée : thème sombre pour le site', 'LOW',   NULL,             'SUGGESTED', NULL, NULL, 1, 2);
