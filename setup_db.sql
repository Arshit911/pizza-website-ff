
-- 1. Create the database
CREATE DATABASE IF NOT EXISTS pizza_craft
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pizza_craft;

-- 2. Users table
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(100) NOT NULL UNIQUE,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Orders table
CREATE TABLE IF NOT EXISTS orders (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    order_number  VARCHAR(20) NOT NULL,
    delivery_type VARCHAR(20) DEFAULT 'delivery',
    first_name    VARCHAR(100),
    last_name     VARCHAR(100),
    phone         VARCHAR(30),
    email         VARCHAR(150),
    address       VARCHAR(255),
    city          VARCHAR(100),
    zip           VARCHAR(30),
    notes         TEXT,
    subtotal      DECIMAL(10,2),
    delivery_fee  DECIMAL(10,2),
    tax           DECIMAL(10,2),
    total         DECIMAL(10,2),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 4. Order items table (one row per cart item)
CREATE TABLE IF NOT EXISTS order_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    order_id    INT NOT NULL,
    pizza_id    VARCHAR(50),
    name        VARCHAR(150) NOT NULL,
    emoji       VARCHAR(10),
    size_label  VARCHAR(50),
    price       DECIMAL(10,2) NOT NULL,
    qty         INT NOT NULL DEFAULT 1,
    is_custom   TINYINT(1) DEFAULT 0,
    description TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);


