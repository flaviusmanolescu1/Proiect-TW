SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS studentfinance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE studentfinance;

DROP TABLE IF EXISTS tranzactii;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE tranzactii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  achitat BOOLEAN NOT NULL DEFAULT FALSE,
  tip ENUM('cheltuiala', 'decont', 'venit') NOT NULL DEFAULT 'cheltuiala',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tranzactii_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_tranzactii_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_tranzactii_user (user_id)
);

INSERT INTO categorii (nume) VALUES ('Logistică'), ('Deplasări'), ('Sponsorizări');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@studentfinance.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@studentfinance.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

-- Tranzacții diferite pentru fiecare utilizator
INSERT INTO tranzactii (user_id, categorie_id, titlu, achitat, tip) VALUES
  (1, 1, '📦 Cumpărat materiale promoționale', FALSE, 'cheltuiala'),
  (1, 2, '🎟️ Decont deplasare conferință', TRUE, 'decont'),
  (1, 3, '💳 Încasare sponsorizare', FALSE, 'venit'),
  (2, 1, '🖨️ Printare afișe eveniment', FALSE, 'cheltuiala'),
  (2, NULL, '📝 Taxă înregistrare documente', FALSE, 'decont');