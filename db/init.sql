-- Database Initialization & Security Configuration
-- Table definitions and seed data are managed exclusively by Rails migrations and seeds.

-- Ensure development database exists with secure character set & collation
CREATE DATABASE IF NOT EXISTS expense_system_development 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

-- Ensure application user exists and has explicit permissions scoped to app databases
CREATE USER IF NOT EXISTS 'expense_user'@'%' IDENTIFIED BY 'expense_password';

-- Grant required permissions to application user
GRANT ALL PRIVILEGES ON expense_system_development.* TO 'expense_user'@'%';

-- Flush privileges to apply security configuration
FLUSH PRIVILEGES;
