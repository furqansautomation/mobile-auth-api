CREATE DATABASE IF NOT EXIST mobile_auth_db;
USE mobile_auth_db;

CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL DEFAULT '',
    last_name VARCHAR(100) NOT NULL DEFAULT '',
    phone VARCHAR(20) DEFAULT NULL,
    occupation VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTs mobiles(
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    company VARCHAR(100) NOT NULL,
    build_date DAT DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company (company),
    INDEX idx_price (price)  
);

INSERT INTO users(email, password) VALUES
('admin@example.com', '$2a$10$admin123'),
('user@example.com', '$2a$10$user123');

INSERT INTO mobiles (name, model, company, build_date, price, created_by) VALUES
('iPhone 15', '15 Pro', 'Apple', '2023-09-01', 1299.99, 1),
('Galaxy S23', 'S23 Ultra', 'Samsung', '2023-02-01', 1199.99, 1),
('Pixel 8', '8 Pro', 'Google', '2023-10-01', 999.99, 2),
('OnePlus 11', '11 5G', 'OnePlus', '2023-01-01', 699.99, 2);