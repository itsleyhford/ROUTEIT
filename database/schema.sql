-- =============================================================
-- ROUTE IT — MySQL schema
-- A Web-Based Jeepney Route Identification and Navigation System
-- for Improving Commuters' Mobility in Cebu City
--
-- How to run (pick one):
--   MySQL Workbench: File > Open SQL Script > schema.sql, then
--                    Query > Execute All (lightning-bolt icon).
--                    Then do the same with seed.sql.
--   Terminal:        npm run db:init   (runs schema.sql + seed.sql)
--
-- WARNING: this drops and recreates the tables (all data is erased).
--
-- Each table below maps to a module in the Functional
-- Decomposition Diagram (Figure 3.1 to 3.3).
-- =============================================================

CREATE DATABASE IF NOT EXISTS routeit
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE routeit;

-- Drop in reverse dependency order so the script can be re-run.
DROP TABLE IF EXISTS route_ratings;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS route_reports;
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS saved_routes;
DROP TABLE IF EXISTS landmark_aliases;
DROP TABLE IF EXISTS landmarks;
DROP TABLE IF EXISTS route_stops;
DROP TABLE IF EXISTS jeepney_routes;
DROP TABLE IF EXISTS boarding_points;
DROP TABLE IF EXISTS users;

-- -------------------------------------------------------------
-- Account Management + User and Activity Management
-- One table for both actors (Use Case Figure 4): commuter, admin.
-- -------------------------------------------------------------
CREATE TABLE users (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name     VARCHAR(60)   NOT NULL,
  last_name      VARCHAR(60)   NOT NULL,
  -- Built automatically from first + last name, so queries can still use full_name.
  full_name      VARCHAR(121)  GENERATED ALWAYS AS (CONCAT(first_name, ' ', last_name)) STORED,
  mobile         VARCHAR(13)   NULL UNIQUE,         -- PH mobile in +639XXXXXXXXX format
  email          VARCHAR(160)  NOT NULL UNIQUE,
  password_hash  VARCHAR(255)  NOT NULL,           -- bcrypt hash, never plain text
  role           ENUM('commuter','admin') NOT NULL DEFAULT 'commuter',
  status         ENUM('active','deactivated') NOT NULL DEFAULT 'active',
  must_change_password BOOLEAN NOT NULL DEFAULT FALSE, -- set when an admin resets the account
  terms_accepted_at DATETIME NULL,                  -- when the user agreed to the Terms & Privacy Policy
  last_login_at  DATETIME NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Route Data Management: boarding points (graph NODES)
-- Pinned on the map by the admin (FDD 3.3). A point flagged
-- is_transfer_point is where commuters usually change jeepneys.
-- -------------------------------------------------------------
CREATE TABLE boarding_points (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(120) NOT NULL,
  landmark_hint     VARCHAR(160) NULL,              -- e.g. "in front of USC Talamban"
  street            VARCHAR(160) NULL,
  barangay          VARCHAR(80)  NULL,
  latitude          DECIMAL(10,7) NOT NULL,
  longitude         DECIMAL(10,7) NOT NULL,
  is_transfer_point BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_boarding_point_name (name)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Route Data Management: jeepney routes
-- Traditional and modern jeepney codes (Ch1 Objective 2).
-- -------------------------------------------------------------
CREATE TABLE jeepney_routes (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code              VARCHAR(10)  NOT NULL UNIQUE,   -- e.g. 17B, 13C, 04L
  name              VARCHAR(160) NOT NULL,          -- e.g. "Apas – Carbon"
  vehicle_type      ENUM('traditional','modern') NOT NULL DEFAULT 'traditional',
  path_description  TEXT NULL,                      -- streets the route passes
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_by        INT UNSIGNED NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_routes_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Route stops: ordered list of boarding points for each route.
-- Consecutive stops become the graph EDGES used by route search
-- (Chapter 2.4, Graph Theory and Shortest-Path Search).
-- -------------------------------------------------------------
CREATE TABLE route_stops (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  route_id           INT UNSIGNED NOT NULL,
  boarding_point_id  INT UNSIGNED NOT NULL,
  stop_order         SMALLINT UNSIGNED NOT NULL,
  CONSTRAINT fk_stops_route FOREIGN KEY (route_id) REFERENCES jeepney_routes(id) ON DELETE CASCADE,
  CONSTRAINT fk_stops_point FOREIGN KEY (boarding_point_id) REFERENCES boarding_points(id) ON DELETE RESTRICT,
  UNIQUE KEY uq_route_stop_order (route_id, stop_order)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Landmarks and aliases used by the search box
-- to recognize places commuters type ("Ayala", "USC TC", "Fuente").
-- Each landmark points to its nearest boarding point.
-- -------------------------------------------------------------
CREATE TABLE landmarks (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name               VARCHAR(120) NOT NULL UNIQUE,
  boarding_point_id  INT UNSIGNED NOT NULL,
  description        VARCHAR(255) NULL,
  created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_landmarks_point FOREIGN KEY (boarding_point_id) REFERENCES boarding_points(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE landmark_aliases (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  landmark_id  INT UNSIGNED NOT NULL,
  alias        VARCHAR(120) NOT NULL,
  CONSTRAINT fk_aliases_landmark FOREIGN KEY (landmark_id) REFERENCES landmarks(id) ON DELETE CASCADE,
  UNIQUE KEY uq_alias (alias)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Saved Routes Management (FDD 3.3)
-- Stores the origin/destination and a snapshot of the chosen
-- option so it can be reopened later.
-- -------------------------------------------------------------
CREATE TABLE saved_routes (
  id                     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id                INT UNSIGNED NOT NULL,
  label                  VARCHAR(120) NULL,             -- e.g. "Home to school"
  origin_point_id        INT UNSIGNED NOT NULL,
  destination_point_id   INT UNSIGNED NOT NULL,
  route_codes            VARCHAR(60) NOT NULL,          -- e.g. "13C → 17B", for quick display
  option_json            JSON NOT NULL,                 -- legs, boarding/alighting points
  created_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_saved_user   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_origin FOREIGN KEY (origin_point_id) REFERENCES boarding_points(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_dest   FOREIGN KEY (destination_point_id) REFERENCES boarding_points(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Activity logs, viewed by the admin filtered by date range.
-- -------------------------------------------------------------
CREATE TABLE activity_logs (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NULL,
  action       VARCHAR(60)  NOT NULL,     -- e.g. LOGIN, ROUTE_CREATE, ACCOUNT_DEACTIVATE
  entity_type  VARCHAR(40)  NULL,         -- e.g. route, boarding_point, user
  entity_id    INT UNSIGNED NULL,
  details      VARCHAR(500) NULL,
  ip_address   VARCHAR(45)  NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  KEY idx_logs_created_at (created_at)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- route_reports: a commuter reports a problem with a jeepney route
-- (wrong stop, wrong code, route changed...). An admin reviews it and
-- marks it resolved or dismissed with a reply. Commuter + admin = 2 actors.
-- ---------------------------------------------------------------------
CREATE TABLE route_reports (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,                 -- commuter who reported
  route_id       INT UNSIGNED NULL,                     -- jeepney route it is about
  issue_type     ENUM('wrong_stop','wrong_code','route_changed','missing_stop','other') NOT NULL,
  route_summary  VARCHAR(200) NULL,                     -- e.g. "13C → 17B: USC TC to Carbon"
  message        VARCHAR(1000) NOT NULL,
  status         ENUM('pending','resolved','dismissed') NOT NULL DEFAULT 'pending',
  admin_reply    VARCHAR(1000) NULL,
  resolved_by    INT UNSIGNED NULL,                     -- admin who handled it
  resolved_at    DATETIME NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_report_user  FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_report_route FOREIGN KEY (route_id)    REFERENCES jeepney_routes(id) ON DELETE SET NULL,
  CONSTRAINT fk_report_admin FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
  KEY idx_reports_status (status)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- notifications: messages to a commuter, e.g. "Your report was resolved".
-- Written in the same transaction as the admin's resolve step.
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  report_id   INT UNSIGNED NULL,
  message     VARCHAR(500) NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user   FOREIGN KEY (user_id)   REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notif_report FOREIGN KEY (report_id) REFERENCES route_reports(id) ON DELETE CASCADE,
  KEY idx_notif_user (user_id, is_read)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- route_ratings: a commuter rates a jeepney route (1 to 5 stars + comment).
-- One rating per commuter per route; rating again updates it.
-- ---------------------------------------------------------------------
CREATE TABLE route_ratings (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  route_id    INT UNSIGNED NOT NULL,
  rating      TINYINT UNSIGNED NOT NULL,
  comment     VARCHAR(500) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rating_user  FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rating_route FOREIGN KEY (route_id) REFERENCES jeepney_routes(id) ON DELETE CASCADE,
  CONSTRAINT chk_rating_range CHECK (rating BETWEEN 1 AND 5),
  UNIQUE KEY uq_rating_user_route (user_id, route_id)
) ENGINE=InnoDB;
