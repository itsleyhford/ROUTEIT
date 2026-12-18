# ROUTE IT

**A Web-Based Jeepney Route Identification and Navigation System for Improving Commuters' Mobility in Cebu City**

BSIT Capstone · University of Cebu Banilad · College of Computer Studies

ROUTE IT helps commuters find which jeepney to ride in Cebu City. A commuter types an origin and a destination, and the system returns the jeepney code(s) to ride, where to board, where to transfer and where to get off, with step-by-step guidance on a map. Administrators keep the route data current.

---

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | **React 18 + Vite** | Component-based UI, fast dev server. A full desktop **website** (top navbar, wide layouts) that still stacks neatly on small screens. A native mobile app is future work. |
| Routing (UI) | React Router 6 | One URL per screen. |
| Map | Leaflet + OpenStreetMap | Free, no API key, fits the project budget. |
| Backend | **Node.js + Express** | REST API in JavaScript, same language as the frontend. |
| Database | **MySQL 8** (managed with MySQL Workbench) | Relational database, as described in Chapter 2 ("administrator-managed relational database"). |
| Auth | JWT + bcrypt | Stateless login tokens; passwords are stored as bcrypt hashes, never plain text. |

---

## Folder structure

```
ROUTEIT/
├── package.json            ← root: runs frontend + backend together (npm workspaces)
├── database/
│   ├── schema.sql          ← all CREATE TABLE statements
│   └── seed.sql            ← sample Cebu routes, stops, landmarks
│
├── backend/                ← BACKEND (Express REST API)
│   ├── .env.example        ← copy to .env and set your MySQL password
│   ├── scripts/initDb.js   ← one-command DB setup (schema + seed + accounts)
│   └── src/
│       ├── index.js        ← starts the server
│       ├── app.js          ← Express app: middleware + routes
│       ├── config/         ← env variables, MySQL connection pool
│       ├── middleware/     ← auth (JWT, roles), error handler
│       ├── routes/         ← URL → controller mapping
│       ├── controllers/    ← request handling, one file per module
│       │   └── admin/      ← admin-only controllers
│       ├── services/       ← business logic (route search engine, place lookup, logs)
│       └── utils/          ← small helpers (validation, errors)
│
└── frontend/               ← FRONTEND (React + Vite)
    ├── vite.config.js      ← forwards /api to the server in development
    └── src/
        ├── main.jsx        ← React entry point
        ├── App.jsx         ← every page and its URL
        ├── api/client.js   ← the only place that calls the backend
        ├── context/        ← AuthContext (logged-in user)
        ├── components/     ← reusable UI (SiteHeader, AuthLayout, MapBackground, CodeBadge, RouteMap, …)
        ├── pages/
        │   ├── Landing.jsx ← landing page (animated jeepney)
        │   ├── commuter/   ← commuter pages (Login, Home, Results, …)
        │   └── admin/      ← desktop screens (Routes, Boarding Points, …)
        └── styles/         ← design tokens + global CSS
```

**How a request flows (good to explain to the panel):**

```
React page → api/client.js → Express route → middleware (auth) → controller → service → MySQL
                                                                                ↓
React page ← JSON response ←──────────────────────────────────────────────────────
```

---

## Setup (Windows, VS Code)

### 1. Install the requirements

- **Node.js 18.18 or newer** (LTS): https://nodejs.org
- **MySQL Server 8** and **MySQL Workbench** (MySQL Installer for Windows installs both). Remember the `root` password you set during installation.
- **Git**

Make sure the MySQL server is running: in Workbench, open your **Local instance** connection. If it connects, the server is running. (If not: Windows search → **Services** → **MySQL80** → Start.)

### 2. Get the code

If your local folder already has the remote set:

```bash
git pull origin main
```

Or clone fresh:

```bash
git clone https://github.com/itsleyhford/ROUTEIT.git
cd ROUTEIT
```

### 3. Install packages (one command installs frontend and backend)

```bash
npm install
```

### 4. Configure the database connection

Copy `backend/.env.example` to `backend/.env`:

```bash
copy backend\.env.example backend\.env      # Windows (Command Prompt)
cp backend/.env.example backend/.env        # Git Bash
```

Open `backend/.env` and put the **same user and password you use to open your Local instance in MySQL Workbench**:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-mysql-root-password
JWT_SECRET=any-long-random-text
```

### 5. Create the database and sample data

Pick **one** of these. Both give the same result.

**Option A: MySQL Workbench**
1. Open your **Local instance** connection.
2. **File → Open SQL Script…** → choose `database/schema.sql` → click the **lightning bolt** (Execute All, `Ctrl+Shift+Enter`).
3. **File → Open SQL Script…** → choose `database/seed.sql` → click the **lightning bolt** again.
4. In the **Schemas** panel, click the refresh icon. You should see the `routeit` database with 11 tables.

Order matters: `schema.sql` first (it creates the database and tables), then `seed.sql` (sample data and demo accounts). Both files start with `USE routeit;`, so you don't need to pick a default schema.

**Option B: one command** (uses the password in `backend/.env`)

```bash
npm run db:init
```

Either way you get the `routeit` database, sample Cebu routes, and two demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@routeit.local` | `Admin@123` |
| Commuter | `juan@routeit.local` or mobile `0917 123 4567` | `Commuter@123` |
| More commuters (for ratings) | `maria@routeit.local`, `paolo@routeit.local` | `Commuter@123` |

> ⚠️ Running `schema.sql` (or `db:init`) **deletes and recreates** all tables. Run it again after pulling changes to `database/schema.sql`, or whenever you want a clean demo database.

**Viewing the data in Workbench:** right-click a table (e.g. `users`) → **Select Rows – Limit 1000**. This is a good way to show the panel that registering, saving a route, or deactivating an account really changes the MySQL tables.

### 6. Run the app

```bash
npm run dev
```

- Landing page: http://localhost:5173
- Commuter app: http://localhost:5173/login (best viewed in the browser's phone view, F12 → device toolbar)
- Admin panel: http://localhost:5173/admin/login (opens the Dashboard after log in)
- API health check: http://localhost:5000/api/health

### Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs backend (port 5000) and frontend (port 5173) together |
| `npm run dev:backend` / `npm run dev:frontend` | Runs only one side |
| `npm run db:init` | Rebuilds the database with sample data |
| `npm run build` | Builds the frontend for deployment (`frontend/dist`) |

### Common problems

| Problem | Fix |
|---|---|
| `Could not connect to MySQL` / `ECONNREFUSED` | The MySQL80 service isn't running (Windows **Services** → MySQL80 → Start). |
| `Access denied for user 'root'@'localhost'` | `DB_PASSWORD` in `backend/.env` doesn't match your Workbench password. |
| `Unknown database 'routeit'` | Run `database/schema.sql` first (step 5). |
| Can't log in with the demo accounts | Run `database/seed.sql` (step 5). |
| Port 5000 or 5173 is already in use | Change `PORT` in `backend/.env` (and the proxy in `frontend/vite.config.js`). |
| Map is grey | The map needs internet to load OpenStreetMap tiles. |

---

## Final project rubric: where each requirement is

Log in with the demo accounts above. Every item below reads from or writes to MySQL.

| Rubric item | Screen (URL) | What to show the panel | Tables |
|---|---|---|---|
| **Landing page** | `/` | Animated jeepney scene, features, Log In / Register buttons | – |
| **Admin dashboard** | `/admin/dashboard` (opens after admin log in) | Live MySQL counts (routes, boarding points, landmarks, commuters active/deactivated, sign-ups this week, saved routes), activity for the last 7 days, most saved routes, recent activity, newest commuters, quick links | all (`COUNT`, `GROUP BY`) |
| **Commuter dashboard** | `/home` (opens after log in) | Greeting, origin → destination search, recent searches, saved-route count and latest saved routes, common jeepney codes | `saved_routes`, `jeepney_routes` |
| **Registration** | Register (`/register`) | 2-step sign-up like PH ride apps: first/last name, +63 mobile, email → password (show/hide, rules) + agree to Terms & Privacy | `users`, `activity_logs` |
| **Login** | Log In (`/login`), Admin Log In (`/admin/login`) | Log in with email **or** mobile number; wrong password shows an error | `users`, `activity_logs` |
| **Data entry** (text fields → MySQL) | Admin → Boarding Points → **+ Add Boarding Point** | Type name, landmark hint, street, barangay, click the map → Save | `boarding_points` |
| **Display** (MySQL → UI) | Admin → Routes / Boarding Points; Commuter → Jeepney Codes, Route Results | Lists and search results come from the database | all |
| **Update** | Admin → Boarding Points → click a row → edit → Save (also Edit Route) | Change the landmark hint, save, the table refreshes | `boarding_points` |
| **Delete** | Admin → Routes → **Delete** (also Saved Routes → Remove) | Confirmation dialog, then the row is gone | `jeepney_routes` (+ its `route_stops` via ON DELETE CASCADE) |
| **Transaction** (2 actors) | Admin → User Accounts → select a commuter → **Deactivate / Reactivate / Reset account** | The **Administrator** changes the **Commuter's** account. The commuter is locked out on their next request (try it in a second browser). | `users` + `activity_logs` in one transaction |
| **Transaction #2** (2 actors, both act) | Commuter → Route Details → **⚑ Report a problem**; Admin → **Route Reports** → reply → **Mark resolved / Dismiss**; Commuter → 🔔 bell and **My Reports** | The **Commuter** reports a wrong stop or code. The **Administrator** replies and resolves it. The commuter sees the reply. | `route_reports` + `notifications` + `activity_logs` in one transaction |
| **Data entry #2 + display** | Commuter → Jeepney Codes → a code → **Ratings** (also *Rate* on Route Details); Admin → **Route Ratings** | Commuter gives 1–5 stars and a comment (rating again updates it). Admin sees the average, star breakdown and latest comments per route; Routes list has a Rating column | `route_ratings` (`AVG`, `GROUP BY`, `ON DUPLICATE KEY UPDATE`) |
| **Activity log filters + CSV** | Admin → Activity Logs | Filter by date range, action and user name/email; **Export CSV** downloads every matching row (opens in Excel) | `activity_logs` + `users` |
| **Use my location** | Commuter → Home → **◎ Use my location** | Browser location → 5 nearest boarding points (haversine distance) with their jeepney codes → **Start here** fills the starting point. If location is denied or unavailable, a map of all boarding points appears so you can click your start instead | `boarding_points`, `route_stops` |
| **Commuter data entry + update** | Route Details → **Save this route** (type a name, e.g. "Home to school"); Saved Routes → **Rename** | Name a saved route when saving it, rename or clear the name later | `saved_routes.label` |
| **Forced password change** | Admin → User Accounts → **Reset account**, then the commuter logs in with the temporary password | The commuter is sent to **Set a new password** and cannot open any other page (the API answers 403 to everything except profile and log out) until they choose a new one | `users.must_change_password` |
| **No internet banner** | Any page | When the browser goes offline a banner says so; when it comes back it says "Back online" (Ch.1 1.5, prototype 05b) | – |
| **Route path editor** | Admin → Routes → + Add Route / click a route | Click boarding points on the map in order, drag or ↑ ↓ to reorder, × to remove, Save | `jeepney_routes` + `route_stops` + `activity_logs` in one transaction |

### How the transaction works

File: `backend/src/controllers/admin/users.controller.js` (helper: `backend/src/config/transaction.js`)

```
START TRANSACTION
  SELECT ... FROM users WHERE id = ? FOR UPDATE   -- lock the commuter's row
  UPDATE users SET status = 'deactivated' ...     -- change the account
  INSERT INTO activity_logs (...)                 -- record who did it, to whom, when
COMMIT                                            -- both saved together
-- if anything fails: ROLLBACK, nothing is saved
```

The same pattern is used when a commuter saves a route (`saved_routes` + `activity_logs`) and when an admin adds or edits a route (`jeepney_routes` + `route_stops` + `activity_logs`). For example, adding a route with a code that already exists fails, so none of its stops are saved either.

**Transaction #2: resolving a route report** (`backend/src/controllers/admin/reports.controller.js`)

```
START TRANSACTION
  SELECT ... FROM route_reports WHERE id = ? FOR UPDATE      -- lock it so two admins can't handle it at once
  UPDATE route_reports SET status = 'resolved', admin_reply = ?, resolved_by = ?, resolved_at = NOW()
  INSERT INTO notifications (user_id, report_id, message)   -- the commuter sees the reply
  INSERT INTO activity_logs (...)                            -- REPORT_RESOLVE
COMMIT   -- or ROLLBACK, e.g. if the report was already handled (409)
```

**Demo script for transaction #2:** as Juan, open any route → **Report a problem** → send. In the admin window open **Route Reports** (the dashboard shows the pending count) → select it → write a reply → **Mark resolved**. Back in Juan's window, the 🔔 bell shows 1 new notification and **My Reports** shows *Resolved* with the admin's reply.

**Demo script for the transaction:** open the commuter app in a normal window (logged in as Juan) and the admin panel in a private window. Deactivate Juan → in Juan's window, tap any tab → he is logged out. Then open Admin → Activity Logs to show the `ACCOUNT_DEACTIVATE` record written in the same transaction.

---

## Modules (from the Functional Decomposition Diagram, Fig. 3.1–3.3)

| Module | Who | Backend | Frontend pages |
|---|---|---|---|
| Dashboards | Commuter, Admin | `admin/dashboard.controller.js` | Home (commuter), Dashboard (admin) |
| Account Management | Commuter, Admin | `auth.controller.js`, `profile.controller.js` | Login, Register, Profile, Admin Login, Admin Profile |
| Route Search Management | Commuter | `search.controller.js` + `services/routeFinder.js` | Home, Route Results, Jeepney Codes |
| Navigation Guidance Management | Commuter | `routeFinder.js → buildSteps()` | Route Details (steps + map), Code Details |
| Saved Routes Management | Commuter | `savedRoutes.controller.js` | Saved Routes |
| Route Data Management | Admin | `admin/routes`, `admin/boardingPoints`, `admin/landmarks` | Routes, Add/Edit Route, Boarding Points, Landmarks & Aliases |
| User and Activity Management | Admin | `admin/users`, `admin/activityLogs`, `services/activityLog.js` | User Accounts, Activity Logs |
| Route Ratings | Commuter, Admin | `ratings.controller.js`, `admin/ratings.controller.js` | Code Details, Route Details (Rate); Route Ratings, Routes (admin) |
| Nearest boarding point | Commuter | `search.controller.js → nearest()` | Home (Use my location) |
| Route Reports (feedback) | Commuter, Admin | `reports.controller.js`, `admin/reports.controller.js` | Report a problem (Route/Code Details), My Reports, bell; Route Reports (admin) |

> The AI Chatbot module from the FDD is **not included** in this version, by the team's decision.

Out of scope (Project Charter): fare computation, real-time vehicle tracking, native mobile app (planned as future work).

---

## Database design

11 tables (`database/schema.sql`):

```
users ─────────────┬──< saved_routes >── boarding_points (origin, destination)
                   ├──< activity_logs
                   └──< jeepney_routes (created_by)

jeepney_routes ──< route_stops >── boarding_points      ← the route network (graph)
landmarks ──< landmark_aliases
landmarks >── boarding_points                            ← "Ayala" → Ayala terminal
```

| Table | Purpose |
|---|---|
| `users` | Commuters and admins (`role`): `first_name`, `last_name`, `full_name` (generated column), unique `mobile` (+63 format), unique `email`, bcrypt `password_hash`, `status` for deactivation, `terms_accepted_at` |
| `boarding_points` | Places where you board/alight, pinned with latitude/longitude. `is_transfer_point` marks transfer nodes. |
| `jeepney_routes` | Jeepney code (17B, 13C…), name, `vehicle_type` traditional/modern, route path |
| `route_stops` | Ordered stops of each route (`stop_order`). Consecutive stops = graph edges. |
| `landmarks`, `landmark_aliases` | Names commuters actually use ("USC TC", "Fuente", "Ayala") so the search box understands them |
| `saved_routes` | A commuter's saved trip, including a JSON snapshot of the chosen option |
| `activity_logs` | Who did what and when (login, add route, deactivate account…), filtered by date in the admin panel |
| `route_reports` | Problems commuters report about a route (`issue_type`, message), with `status` pending / resolved / dismissed, the admin's reply, who resolved it and when |
| `route_ratings` | 1–5 star rating + optional comment per commuter per route (`UNIQUE (user_id, route_id)`, `CHECK rating BETWEEN 1 AND 5`) |
| `notifications` | Messages to a commuter (e.g. "Your report about 17B was resolved"), written in the same transaction as the resolve step; `is_read` drives the bell |

---

## How route search works (Chapter 2.4, Graph Theory)

File: `backend/src/services/routeFinder.js`

1. **Build a graph** from the database. Each **boarding point is a node**. Each pair of consecutive stops on a jeepney route is an **edge** labeled with the route code. The edge **weight** is the distance in km (haversine formula).
2. **Run Dijkstra's algorithm** from the origin to the destination. The search state is *(current point, current jeepney)*.
3. **Transfer penalty:** whenever the jeepney code changes, 3 km is added to the cost. So the search prefers **fewer transfers**, which is how commuters judge a convenient trip (Synapse Social, 2026).
4. The path is grouped into **legs** (one jeepney ride each), and turned into **step-by-step guidance**: where to wait, which code to ride, where to transfer, where to get off.
5. **Alternatives:** the search is re-run without each route used in the best option, giving up to 3 different options.

Place names typed by the commuter are matched against boarding point names, landmark names, and aliases (`services/placeResolver.js`).

Current assumption: a jeepney runs the same stops in both directions.

---

## API reference

All endpoints start with `/api`. Logged-in endpoints need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | public | Create commuter account |
| POST | `/auth/login` | public | Log in with email or mobile (`portal: "admin"` for admin panel) |
| POST | `/auth/logout` | logged in | Records the logout |
| GET | `/auth/check?email=&mobile=` | public | Is the email / mobile already registered? (sign-up step 1) |
| GET | `/auth/me` | logged in | Current user |
| GET / PUT | `/profile` | logged in | View / update profile and password |
| GET | `/places/suggest?q=` | commuter | Autocomplete for origin/destination |
| GET | `/search/routes?origin=&destination=` | commuter | Route options with steps |
| GET | `/jeepney-routes?q=` | commuter | Search by jeepney code |
| GET | `/jeepney-routes/:code` | commuter | Route path and stops of one code |
| GET / POST | `/saved-routes` | commuter | List / save a route |
| GET / DELETE | `/saved-routes/:id` | commuter | Open / remove a saved route |
| PATCH | `/saved-routes/:id` | commuter | Rename a saved route (`{ label }`) |
| GET | `/places/nearest?lat=&lng=` | commuter | 5 closest boarding points with distance and codes |
| GET | `/places/points` | commuter | All boarding points (fallback map when location is off) |
| GET | `/jeepney-routes/:id/ratings` | commuter | Average, star breakdown, my rating, latest comments |
| PUT | `/jeepney-routes/:id/rating` | commuter | Save or update my 1–5 star rating |
| GET | `/admin/ratings` | admin | Average rating per route + latest comments |
| GET | `/admin/activity-logs/export?from=&to=&action=&user=` | admin | Download the filtered logs as CSV |
| POST | `/reports` | commuter | Report a problem with a route |
| GET | `/reports/mine` | commuter | My reports with status and admin reply |
| GET / POST | `/notifications`, `/notifications/read` | commuter | Bell: latest notifications, mark all read |
| GET | `/admin/reports?status=` | admin | List reports (pending / resolved / dismissed) |
| PATCH | `/admin/reports/:id` | admin | Resolve or dismiss with a reply (**transaction**) |
| CRUD | `/admin/routes` | admin | Jeepney routes with ordered stops |
| CRUD | `/admin/boarding-points` | admin | Boarding points (map pin) |
| CRUD | `/admin/landmarks` | admin | Landmarks and aliases |
| GET | `/admin/users`, `/admin/users/:id` | admin | List / view accounts |
| PATCH | `/admin/users/:id/status` | admin | Deactivate or reactivate |
| POST | `/admin/users/:id/reset` | admin | Reset account (temporary password) |
| GET | `/admin/activity-logs?from=&to=&action=` | admin | Logs by date range |
| GET | `/admin/dashboard` | admin | Dashboard counts, 7-day activity, most saved routes, recent activity |

---

## Security notes

- Passwords are hashed with **bcrypt**; the database never stores plain passwords.
- All SQL uses **parameterized queries** (`?` placeholders) to prevent SQL injection.
- Every admin endpoint checks the **role** on the server, not only in the UI.
- A deactivated account is blocked on its next request, even if it still has a token.
- `backend/.env` holds secrets and is ignored by Git.

---

## Design system

From the team's approved Design System v1 (`frontend/src/styles/tokens.css`):

- Primary red `#C8102E`, secondary navy `#12355B`, accent yellow `#FFC72C`
- Font: **Barlow** (Code 32, H1 28, H2 22, H3 18, Body 16, Caption 13)
- Jeepney code badge: traditional = yellow signboard with ink text, modern = navy with white text
- 8-pt spacing grid, 16 px side margins, 44 px minimum tap targets
- Page names in code comments match the Figma frame numbers (e.g. `05 – Home`, `51 – Route List`)

### Website layout

- **Commuter pages** use a navy top navbar (Home · Jeepney Codes · Saved Routes · Profile · Log out) and a content area up to 1200 px wide. Results and Route Details show the list and the map side by side; Home has a wide search bar with saved routes and common codes in a grid.
- **Log In, Register, Admin Log In** share one layout (`AuthLayout`): a red brand panel and the form card, both over an animated city map with jeepneys driving their routes (`MapBackground`, plain SVG). Because the layout stays mounted, switching between Log In and Register (and between the two sign-up steps) only slides and fades the form.
- **Admin panel** keeps the side navigation; the Dashboard opens after admin log in.
- Below 1000 px the side-by-side layouts stack; below 760 px the navbar wraps, so the site still works on a phone.

---

## Sample data disclaimer

The routes, stops and coordinates in `database/seed.sql` are **sample data for development**. Verify every jeepney code and stop against the Cebu City Transport Office / LTFRB route list (LPTRP 2024–2028) during the route data survey, and update them through the admin panel or the seed file.

## Team

<!-- Add member names and roles here -->
