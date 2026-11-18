-- Migration du 18/11/2026 : la newsletter (inscription avec double consentement).
-- À lancer UNE fois sur une base déjà créée, avec le compte admin MySQL. Une base neuve n'en a pas besoin (schema.sql).
SET NAMES utf8mb4;
USE purezen;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    subscriber_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email                  VARCHAR(255) NOT NULL UNIQUE,
    status                 ENUM('PENDING','CONFIRMED') NOT NULL DEFAULT 'PENDING',
    confirm_token_hash     CHAR(64) UNIQUE,          -- empreinte du lien de confirmation (effacée après usage)
    confirm_expires_at     DATETIME,
    unsubscribe_token_hash CHAR(64) NOT NULL UNIQUE, -- empreinte du lien de désinscription (dans chaque newsletter)
    created_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    confirmed_at           DATETIME
) ENGINE=InnoDB;
