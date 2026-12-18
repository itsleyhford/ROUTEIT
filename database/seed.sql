-- =============================================================
-- ROUTE IT — sample data for development and demo
--
-- IMPORTANT: the routes, stops and coordinates below are SAMPLE
-- data for testing the system. Verify every jeepney code and stop
-- against the Cebu City Transport Office / LTFRB route list (LPTRP
-- 2024–2028) during the route data survey before the final defense.
--
-- Run AFTER schema.sql. Works in MySQL Workbench (open the file,
-- then Query > Execute All, the lightning-bolt icon) or with
-- npm run db:init.
-- =============================================================

USE routeit;

-- ---------------- Demo accounts ----------------
-- Passwords are stored as bcrypt hashes, never as plain text.
--   admin@routeit.local  /  Admin@123
--   juan@routeit.local   /  Commuter@123   (mobile 0917 123 4567)
INSERT INTO users (id, first_name, last_name, mobile, email, password_hash, role, terms_accepted_at) VALUES
  (1, 'ROUTE IT', 'Admin',     NULL,            'admin@routeit.local', '$2a$10$SnA/jdmI/OIyuD6nk5Px7eAJ15H47mu.6EP/8/n5ZVmRX9tKSykuS', 'admin',    NOW()),
  (2, 'Juan',     'Dela Cruz', '+639171234567', 'juan@routeit.local',  '$2a$10$VuObiJb2flwhw61dWqygL./5WdsDSyiGYQMJtkbXhEGw.2qrw5UgK', 'commuter', NOW());

-- ---------------- Boarding points (graph nodes) ----------------
INSERT INTO boarding_points (id, name, landmark_hint, street, barangay, latitude, longitude, is_transfer_point) VALUES
  (1,  'Gaisano Grand Talamban',   'in front of Gaisano Grand',          'Gov. M. Cuenco Ave.',      'Talamban',   10.3655000, 123.9137000, FALSE),
  (2,  'USC Talamban Campus',      'in front of USC TC main gate',       'Gov. M. Cuenco Ave.',      'Talamban',   10.3529000, 123.9135000, FALSE),
  (3,  'UC Banilad',               'in front of UC Banilad',             'Gov. M. Cuenco Ave.',      'Banilad',    10.3383000, 123.9116000, FALSE),
  (4,  'Banilad Town Centre',      'near BTC, Banilad crossing',         'Gov. M. Cuenco Ave.',      'Banilad',    10.3420000, 123.9105000, TRUE),
  (5,  'IT Park',                  'Apas side, near the IT Park terminal','Salinas Drive',           'Apas',       10.3304000, 123.9062000, TRUE),
  (6,  'JY Square',                'in front of JY Square Mall',         'Salinas Drive',            'Lahug',      10.3307000, 123.8985000, FALSE),
  (7,  'Ayala Center Cebu',        'Ayala terminal, Cardinal Rosales Ave.','Cardinal Rosales Ave.',  'Luz',        10.3181000, 123.9050000, TRUE),
  (8,  'Capitol',                  'near the Provincial Capitol',        'Escario St.',              'Capitol Site',10.3170000, 123.8913000, FALSE),
  (9,  'Fuente Osmeña',            'Fuente Circle, near Robinsons Fuente','Osmeña Blvd.',            'Kamputhaw',  10.3108000, 123.8936000, TRUE),
  (10, 'Colon',                    'near Metro Colon / Gaisano Main',    'Colon St.',                'Sta. Cruz',  10.2966000, 123.9010000, TRUE),
  (11, 'Carbon Market',            'Carbon terminal, M.C. Briones St.',  'M.C. Briones St.',         'Ermita',     10.2928000, 123.8978000, FALSE),
  (12, 'SM City Cebu',             'SM terminal, North Reclamation',     'Juan Luna Ave.',           'Mabolo',     10.3115000, 123.9180000, TRUE),
  (13, 'Robinsons Galleria Cebu',  'in front of Robinsons Galleria',     'Gen. Maxilom Ave. Ext.',   'Tejero',     10.3036000, 123.9060000, FALSE),
  (14, 'Labangon',                 'Labangon crossing, near the market', 'F. Llamas St.',            'Labangon',   10.2995000, 123.8800000, FALSE),
  (15, 'Urgello',                  'near Sacred Heart Hospital',         'Urgello St.',              'Sambag II',  10.3010000, 123.8935000, FALSE),
  (16, 'Pit-os',                   'Pit-os terminal',                    'Gov. M. Cuenco Ave.',      'Pit-os',     10.3880000, 123.9180000, FALSE);

-- ---------------- Jeepney routes ----------------
INSERT INTO jeepney_routes (id, code, name, vehicle_type, path_description) VALUES
  (1, '17B', 'Apas – Carbon',              'traditional', 'Salinas Dr. – Escario St. – Osmeña Blvd. – Colon St. – M.C. Briones St.'),
  (2, '13C', 'Talamban – Colon',           'traditional', 'Gov. M. Cuenco Ave. – Banilad – Cardinal Rosales Ave. – Osmeña Blvd. – Colon St.'),
  (3, '04L', 'Lahug – SM City Cebu',       'traditional', 'Salinas Dr. – Cardinal Rosales Ave. – Juan Luna Ave.'),
  (4, '12L', 'Labangon – Ayala',           'traditional', 'F. Llamas St. – Osmeña Blvd. – Escario St. – Cardinal Rosales Ave.'),
  (5, '01K', 'Urgello – SM City Cebu',     'traditional', 'Urgello St. – Colon St. – Gen. Maxilom Ave. Ext. – Juan Luna Ave.'),
  (6, '62B', 'Pit-os – Carbon',            'modern',      'Gov. M. Cuenco Ave. – Banilad – Gorordo Ave. – Osmeña Blvd. – Colon St. – M.C. Briones St.');

-- ---------------- Ordered stops per route (graph edges) ----------------
INSERT INTO route_stops (route_id, boarding_point_id, stop_order) VALUES
  -- 17B Apas – Carbon
  (1, 5, 1), (1, 6, 2), (1, 8, 3), (1, 9, 4), (1, 10, 5), (1, 11, 6),
  -- 13C Talamban – Colon
  (2, 1, 1), (2, 2, 2), (2, 3, 3), (2, 4, 4), (2, 7, 5), (2, 9, 6), (2, 10, 7),
  -- 04L Lahug – SM City Cebu
  (3, 6, 1), (3, 5, 2), (3, 7, 3), (3, 12, 4),
  -- 12L Labangon – Ayala
  (4, 14, 1), (4, 9, 2), (4, 8, 3), (4, 7, 4),
  -- 01K Urgello – SM City Cebu
  (5, 15, 1), (5, 10, 2), (5, 13, 3), (5, 12, 4),
  -- 62B Pit-os – Carbon
  (6, 16, 1), (6, 1, 2), (6, 2, 3), (6, 4, 4), (6, 9, 5), (6, 10, 6), (6, 11, 7);

-- ---------------- Landmarks and aliases (used by route search) ----------------
INSERT INTO landmarks (id, name, boarding_point_id, description) VALUES
  (1,  'University of San Carlos – Talamban', 2,  'USC Talamban Campus'),
  (2,  'University of Cebu – Banilad',        3,  'UC Banilad Campus'),
  (3,  'Cebu IT Park',                        5,  'Business park in Apas/Lahug'),
  (4,  'Ayala Center Cebu',                   7,  'Mall in Cebu Business Park'),
  (5,  'SM City Cebu',                        12, 'Mall in North Reclamation Area'),
  (6,  'Fuente Osmeña Circle',                9,  'Rotunda on Osmeña Blvd.'),
  (7,  'Colon Street',                        10, 'Oldest street in the Philippines'),
  (8,  'Carbon Market',                       11, 'Largest public market in Cebu City'),
  (9,  'Cebu Provincial Capitol',             8,  'Capitol building on Escario St.'),
  (10, 'Gaisano Grand Talamban',              1,  'Mall in Talamban');

INSERT INTO landmark_aliases (landmark_id, alias) VALUES
  (1, 'USC TC'), (1, 'USC Talamban'), (1, 'San Carlos Talamban'),
  (2, 'UC'), (2, 'UC Banilad'),
  (3, 'IT Park'), (3, 'Apas'),
  (4, 'Ayala'), (4, 'Ayala Mall'),
  (5, 'SM'), (5, 'SM Cebu'),
  (6, 'Fuente'), (6, 'Fuente Circle'),
  (7, 'Colon'), (7, 'Metro Colon'),
  (8, 'Carbon'), (8, 'Merkado sa Carbon'),
  (9, 'Capitol'),
  (10, 'Gaisano Talamban'), (10, 'Talamban');

-- Sample route reports (commuter → admin). One already handled, one waiting.
INSERT INTO route_reports (id, user_id, route_id, issue_type, route_summary, message, status, admin_reply, resolved_by, resolved_at, created_at) VALUES
  (1, 2, 4, 'route_changed', '12L: Labangon – Ayala', '12L no longer passes Escario St. in the afternoon, it turns at Capitol.', 'resolved', 'Thanks Juan! We checked with the drivers and updated the 12L path.', 1, NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 2 DAY),
  (2, 2, 1, 'wrong_stop', '17B: Apas – Carbon', 'The 17B stop at Fuente is on the other side of the circle, near Robinsons.', 'pending', NULL, NULL, NULL, NOW() - INTERVAL 3 HOUR);

INSERT INTO notifications (user_id, report_id, message, is_read, created_at) VALUES
  (2, 1, 'Your report about 12L was resolved: Thanks Juan! We checked with the drivers and updated the 12L path.', TRUE, NOW() - INTERVAL 1 DAY);

-- A few more sample commuters, so route ratings have something to average.
-- (Same demo password as Juan: Commuter@123)
INSERT INTO users (id, first_name, last_name, mobile, email, password_hash, role, terms_accepted_at) VALUES
  (3, 'Maria', 'Santos', '+639181112222', 'maria@routeit.local', '$2a$10$VuObiJb2flwhw61dWqygL./5WdsDSyiGYQMJtkbXhEGw.2qrw5UgK', 'commuter', NOW()),
  (4, 'Paolo', 'Reyes',  '+639193334444', 'paolo@routeit.local', '$2a$10$VuObiJb2flwhw61dWqygL./5WdsDSyiGYQMJtkbXhEGw.2qrw5UgK', 'commuter', NOW());

-- Sample route ratings (1–5 stars)
INSERT INTO route_ratings (user_id, route_id, rating, comment) VALUES
  (2, 1, 4, 'Frequent trips, but crowded at rush hour.'),
  (3, 1, 5, 'Fastest way from IT Park to Carbon.'),
  (4, 1, 3, NULL),
  (2, 2, 4, 'Easy ride from USC TC to Colon.'),
  (3, 6, 5, 'Modern jeep is air-conditioned and clean.'),
  (4, 3, 2, 'Long wait at Lahug in the afternoon.');
