-- =====================================================================
-- YayDone — création du schéma et des données de démonstration.
-- Exécuté automatiquement par l'image PostgreSQL au PREMIER démarrage
-- (fichier monté dans /docker-entrypoint-initdb.d/).
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    owner_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(150) NOT NULL,
    description  TEXT,
    priority     VARCHAR(10)  NOT NULL DEFAULT 'MEDIUM'
                 CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    due_date     DATE,
    status       VARCHAR(10)  NOT NULL DEFAULT 'TODO'
                 CHECK (status IN ('PROPOSED', 'TODO', 'DONE', 'REFUSED')),
    completed_at TIMESTAMPTZ,
    user_id      INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,    -- qui réalise
    project_id   INTEGER      REFERENCES projects(id) ON DELETE CASCADE,          -- NULL = personnelle
    created_by   INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,    -- qui a créé
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_user    ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);

-- ---------------------------------------------------------------------
-- Données de démonstration
-- Mot de passe des deux comptes : Demo1234!  (haché avec bcrypt)
-- ---------------------------------------------------------------------
INSERT INTO users (name, email, password_hash) VALUES
  ('Sahar', 'sahar@yaydone.dev', '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),
  ('Amine', 'amine@yaydone.dev', '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK');

-- Tâches personnelles de Sahar (id 1)
INSERT INTO tasks (title, description, priority, due_date, status, completed_at, user_id, created_by) VALUES
  ('Préparer la soutenance', 'Slides + répétition de la démo', 'HIGH',   CURRENT_DATE + 1, 'TODO', NULL,  1, 1),
  ('Séance de sport',        '30 min de course',                'LOW',    CURRENT_DATE,     'DONE', NOW(), 1, 1),
  ('Lire un chapitre',       NULL,                              'MEDIUM', CURRENT_DATE,     'TODO', NULL,  1, 1);

-- Projet de Sahar, avec des tâches proposées à Amine (id 2)
INSERT INTO projects (name, description, owner_id) VALUES
  ('Site du club', 'Refonte du site web du club informatique', 1);

INSERT INTO tasks (title, description, priority, due_date, status, user_id, project_id, created_by) VALUES
  ('Maquette page d''accueil', 'Proposer 2 variantes', 'HIGH',   CURRENT_DATE + 3, 'TODO',     2, 1, 1),
  ('Rédiger la page « À propos »', NULL,               'MEDIUM', CURRENT_DATE + 5, 'PROPOSED', 2, 1, 1);
