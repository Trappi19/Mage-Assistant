-- Script SQL pour Mage Assistant
-- Exécuter avec : mysql -u sevan -p < database.sql

CREATE DATABASE IF NOT EXISTS mage_assistant
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mage_assistant;

CREATE TABLE IF NOT EXISTS notes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titre       VARCHAR(255)  NOT NULL,
  contenu     TEXT,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Index pour trier par date rapidement
CREATE INDEX idx_notes_created ON notes (created_at DESC);
