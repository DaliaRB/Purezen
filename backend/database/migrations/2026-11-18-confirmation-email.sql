-- Migration du 18/11/2026 : confirmation de l'adresse e-mail à l'inscription.
-- À lancer UNE fois sur une base déjà créée, avec le compte admin MySQL (pas le compte de l'API, qui n'a pas le droit ALTER).
-- Une base neuve n'en a pas besoin : schema.sql contient déjà ces colonnes.
SET NAMES utf8mb4;
USE purezen;

ALTER TABLE users
    ADD COLUMN email_verified          BOOLEAN  NOT NULL DEFAULT FALSE AFTER is_active,
    ADD COLUMN verification_token_hash CHAR(64) NULL     AFTER email_verified,  -- empreinte SHA-256 du jeton, jamais le jeton
    ADD COLUMN verification_expires_at DATETIME NULL     AFTER verification_token_hash,
    ADD UNIQUE INDEX uq_users_verification_token (verification_token_hash);

-- les comptes qui existent déjà (comptes de test) sont considérés comme confirmés
UPDATE users SET email_verified = TRUE;
