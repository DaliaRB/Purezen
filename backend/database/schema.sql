SET NAMES utf8mb4;
USE purezen;
-- 1. users : les comptes du site (clients et administrateurs)
CREATE TABLE users (
                       user_id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                       last_name      VARCHAR(60)  NOT NULL,
                       first_name     VARCHAR(60)  NOT NULL,
                       email          VARCHAR(255) NOT NULL UNIQUE,
                       password_hash  CHAR(60)     NOT NULL,
                       role           ENUM('CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
                       address        VARCHAR(255),
                       phone          VARCHAR(20),
                       is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
                       email_verified BOOLEAN      NOT NULL DEFAULT FALSE,   -- adresse confirmée par le lien reçu par e-mail
                       verification_token_hash CHAR(64) UNIQUE,              -- empreinte SHA-256 du jeton (jamais le jeton lui-même)
                       verification_expires_at DATETIME,                     -- le lien expire après 24 h
                       created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. categories : les pièces (Salon, Chambre bébé…), rangées en 5 univers
CREATE TABLE categories (
                            category_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                            name           VARCHAR(80)  NOT NULL,
                            universe       ENUM('INDOOR','KIDS','OUTDOOR','PLANTS','PETS') NOT NULL,
                            display_order  TINYINT UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 3. products : les meubles (chaque meuble appartient à une pièce)
CREATE TABLE products (
                          product_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                          name               VARCHAR(120)  NOT NULL,
                          description        TEXT          NOT NULL,
                          price              DECIMAL(10,2) NOT NULL,
                          stock              INT UNSIGNED  NOT NULL DEFAULT 0,
                          dimensions         VARCHAR(60),
                          material           VARCHAR(60)   NOT NULL,
                          country_of_origin  VARCHAR(60)   NOT NULL,
                          image_url          VARCHAR(255)  NOT NULL,
                          image_alt          VARCHAR(150)  NOT NULL,
                          pet_safe           BOOLEAN       NOT NULL DEFAULT FALSE,
                          created_at         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          category_id        INT UNSIGNED  NOT NULL,
                          CONSTRAINT chk_products_price CHECK (price > 0),
                          CONSTRAINT fk_products_category FOREIGN KEY (category_id)
                              REFERENCES categories(category_id)
) ENGINE=InnoDB;

-- 4. orders : les commandes (le paiement Stripe est rangé ici)
CREATE TABLE orders (
                        order_id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                        order_number              VARCHAR(20)   NOT NULL UNIQUE,
                        ordered_at                DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        status                    ENUM('PENDING_PAYMENT','PAID','SHIPPED','DELIVERED','CANCELLED','REFUNDED')
                                                                NOT NULL DEFAULT 'PENDING_PAYMENT',
                        total                     DECIMAL(10,2) NOT NULL,
                        shipping_address          VARCHAR(255)  NOT NULL,
                        stripe_session_id         VARCHAR(255)  UNIQUE,
                        stripe_payment_intent_id  VARCHAR(255)  UNIQUE,
                        paid_at                   DATETIME,
                        user_id                   INT UNSIGNED,
                        CONSTRAINT chk_orders_total CHECK (total > 0),
                        CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
                            REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. order_items : les lignes d'une commande (table de liaison n,n)
CREATE TABLE order_items (
                             order_id    INT UNSIGNED      NOT NULL,
                             product_id  INT UNSIGNED      NOT NULL,
                             quantity    SMALLINT UNSIGNED NOT NULL,
                             unit_price  DECIMAL(10,2)     NOT NULL,
                             PRIMARY KEY (order_id, product_id),
                             CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
                             CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
                                 REFERENCES orders(order_id) ON DELETE CASCADE,
                             CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
                                 REFERENCES products(product_id)
) ENGINE=InnoDB;

-- 6. newsletter_subscribers : les abonnés à la newsletter (sans lien avec users : un visiteur peut s'abonner)
--    double consentement : l'adresse n'est CONFIRMED qu'après le clic sur le lien reçu par e-mail
CREATE TABLE newsletter_subscribers (
                                        subscriber_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                                        email                  VARCHAR(255) NOT NULL UNIQUE,
                                        status                 ENUM('PENDING','CONFIRMED') NOT NULL DEFAULT 'PENDING',
                                        confirm_token_hash     CHAR(64) UNIQUE,          -- empreinte du lien de confirmation
                                        confirm_expires_at     DATETIME,
                                        unsubscribe_token_hash CHAR(64) NOT NULL UNIQUE, -- empreinte du lien de désinscription
                                        created_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                        confirmed_at           DATETIME
) ENGINE=InnoDB;

-- Index : accélèrent les recherches fréquentes
CREATE INDEX idx_products_price      ON products(price);
CREATE INDEX idx_categories_universe ON categories(universe, display_order);
CREATE INDEX idx_orders_date         ON orders(ordered_at);
CREATE INDEX idx_orders_user_status  ON orders(user_id, status);