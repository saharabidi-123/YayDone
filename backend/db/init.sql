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
-- Données de démonstration : 5 comptes, un par situation à tester.
-- Mot de passe de TOUS les comptes : Demo1234!  (haché avec bcrypt)
--
--   1. Sahar   — propriétaire d'un projet ET membre d'un autre, tâches perso variées
--   2. Amine   — membre uniquement : tâche acceptée, propositions reçues, suggestion, refus
--   3. Nour    — propriétaire : suggestion à traiter, proposition en attente, proposition refusée
--   4. Yassine — usage 100 % personnel, sans projet : retard, aujourd'hui, semaine bien remplie
--   5. Lina    — compte neuf, totalement vide (états vides)
-- ---------------------------------------------------------------------
INSERT INTO users (name, email, password_hash) VALUES
  ('Sahar',   'sahar@yaydone.dev',   '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),  -- id 1
  ('Amine',   'amine@yaydone.dev',   '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),  -- id 2
  ('Nour',    'nour@yaydone.dev',    '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),  -- id 3
  ('Yassine', 'yassine@yaydone.dev', '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK'),  -- id 4
  ('Lina',    'lina@yaydone.dev',    '$2b$10$ESmxWTsUmLnT3XaVX0devO6Guj0SNPTflqFWHvU6Ip6HCC4N28aVK');  -- id 5

INSERT INTO categories (name, color, user_id) VALUES
  ('Études',  '#C8B6FF', 1),  -- id 1
  ('Sport',   '#3DBE7A', 1),  -- id 2
  ('Lecture', '#F4A261', 1),  -- id 3
  ('Design',  '#FFB8C9', 2),  -- id 4
  ('Cours',   '#9FD3FF', 3),  -- id 5
  ('Travail', '#FF7A59', 4),  -- id 6
  ('Maison',  '#FFD66B', 4),  -- id 7
  ('Santé',   '#A6E4CC', 4);  -- id 8

-- ----------------------------------------------------- tâches personnelles
INSERT INTO tasks (title, description, priority, due_date, status, completed_at, category_id, user_id, created_by) VALUES
  -- Sahar : demain, aujourd'hui (une faite, une à faire), en retard, à venir, faites cette semaine
  ('Préparer la soutenance', 'Slides + répétition de la démo', 'HIGH',   CURRENT_DATE + 1, 'TODO', NULL, 1, 1, 1),
  ('Séance de sport',        '30 min de course',                'LOW',    CURRENT_DATE,     'DONE', NOW(), 2, 1, 1),
  ('Lire un chapitre',       NULL,                              'MEDIUM', CURRENT_DATE,     'TODO', NULL, 3, 1, 1),
  ('Rendre le TP de réseaux', NULL,                             'HIGH',   CURRENT_DATE - 2, 'TODO', NULL, 1, 1, 1),
  ('Réviser le chapitre 4',  NULL,                              'MEDIUM', CURRENT_DATE + 4, 'TODO', NULL, 1, 1, 1),
  ('Yoga',                   NULL,                              'LOW',    CURRENT_DATE - 1, 'DONE', NOW() - INTERVAL '1 day',  2, 1, 1),
  ('Finir le roman',         NULL,                              'LOW',    NULL,             'DONE', NOW() - INTERVAL '3 days', 3, 1, 1),

  -- Amine : quelques tâches à lui
  ('Mettre à jour mon portfolio', NULL, 'MEDIUM', CURRENT_DATE + 2, 'TODO', NULL, 4, 2, 2),
  ('Acheter un carnet de croquis', NULL, 'LOW',   NULL,             'DONE', NOW() - INTERVAL '2 days', NULL, 2, 2),

  -- Nour
  ('Corriger les exercices', NULL, 'MEDIUM', CURRENT_DATE, 'TODO', NULL, 5, 3, 3),

  -- Yassine : tout en personnel (retard, aujourd'hui, à venir, sans date, semaine remplie)
  ('Payer la facture d''électricité', NULL,                 'HIGH',   CURRENT_DATE - 3, 'TODO', NULL, 7, 4, 4),
  ('Envoyer le rapport hebdo',        'Avant 17h',          'HIGH',   CURRENT_DATE,     'TODO', NULL, 6, 4, 4),
  ('Boire 2 L d''eau',                NULL,                 'LOW',    CURRENT_DATE,     'DONE', NOW(), 8, 4, 4),
  ('Appeler le dentiste',             NULL,                 'MEDIUM', CURRENT_DATE,     'TODO', NULL, 8, 4, 4),
  ('Ranger le bureau',                NULL,                 'LOW',    CURRENT_DATE + 2, 'TODO', NULL, 7, 4, 4),
  ('Préparer la réunion client',      'Ordre du jour + démo', 'HIGH', CURRENT_DATE + 6, 'TODO', NULL, 6, 4, 4),
  ('Apprendre 10 mots d''espagnol',   NULL,                 'LOW',    NULL,             'TODO', NULL, NULL, 4, 4),
  ('Faire les courses',               NULL,                 'MEDIUM', CURRENT_DATE - 1, 'DONE', NOW() - INTERVAL '1 day',  7, 4, 4),
  ('Marche de 30 min',                NULL,                 'LOW',    CURRENT_DATE - 1, 'DONE', NOW() - INTERVAL '1 day',  8, 4, 4),
  ('Répondre aux mails',              NULL,                 'MEDIUM', CURRENT_DATE - 2, 'DONE', NOW() - INTERVAL '2 days', 6, 4, 4),
  ('Lessive',                         NULL,                 'LOW',    CURRENT_DATE - 4, 'DONE', NOW() - INTERVAL '4 days', 7, 4, 4),
  ('Mettre à jour le planning',       NULL,                 'MEDIUM', CURRENT_DATE - 5, 'DONE', NOW() - INTERVAL '5 days', 6, 4, 4),
  ('Séance de natation',              NULL,                 'LOW',    CURRENT_DATE - 5, 'DONE', NOW() - INTERVAL '5 days', 8, 4, 4);

-- ----------------------------------------------------- projets
INSERT INTO projects (name, description, owner_id) VALUES
  ('Site du club',      'Refonte du site web du club informatique',   1),  -- id 1 (Sahar)
  ('Révisions examens', 'On se partage les fiches de révision du S1', 3);  -- id 2 (Nour)

-- Tâches de projets (la catégorie est celle de la personne qui réalise)
INSERT INTO tasks (title, description, priority, due_date, status, completed_at, category_id, user_id, project_id, created_by) VALUES
  -- Projet 1 « Site du club » (Sahar) : Amine membre
  ('Maquette page d''accueil',     'Proposer 2 variantes',             'HIGH',   CURRENT_DATE + 3, 'TODO',      NULL, 4,    2,    1, 1),
  ('Choisir la typographie',       NULL,                               'MEDIUM', NULL,             'DONE',      NOW() - INTERVAL '1 day', 4, 2, 1, 1),
  ('Rédiger la page « À propos »', NULL,                               'MEDIUM', CURRENT_DATE + 5, 'PROPOSED',  NULL, NULL, 2,    1, 1),
  ('Ajouter un mode sombre',       'Idée : thème sombre pour le site', 'LOW',    NULL,             'SUGGESTED', NULL, NULL, NULL, 1, 2),

  -- Projet 2 « Révisions examens » (Nour) : Sahar et Amine membres
  ('Fiche : bases de données',     NULL,                               'HIGH',   CURRENT_DATE + 2, 'TODO',      NULL, 1,    1,    2, 3),
  ('Fiche : algorithmique',        NULL,                               'MEDIUM', NULL,             'DONE',      NOW() - INTERVAL '2 days', 1, 1, 2, 3),
  ('Fiche : réseaux',              NULL,                               'MEDIUM', CURRENT_DATE + 4, 'TODO',      NULL, NULL, 2,    2, 3),
  ('Fiche : systèmes d''exploitation', NULL,                           'MEDIUM', CURRENT_DATE + 6, 'PROPOSED',  NULL, NULL, 1,    2, 3),
  ('Fiche : génie logiciel',       NULL,                               'LOW',    CURRENT_DATE + 7, 'PROPOSED',  NULL, NULL, 2,    2, 3),
  ('Fiche : probabilités',         NULL,                               'LOW',    NULL,             'REFUSED',   NULL, NULL, 2,    2, 3),
  ('Quiz d''entraînement en ligne', 'Un quiz de 10 questions par matière', 'MEDIUM', NULL,         'SUGGESTED', NULL, NULL, NULL, 2, 1);
