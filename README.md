# ROUTE IT

**A Web-Based Jeepney Route Identification and Navigation System for Improving Commuters' Mobility in Cebu City**

BSIT Capstone · University of Cebu Banilad · College of Computer Studies

ROUTE IT helps commuters find which jeepney to ride in Cebu City. A commuter types an origin and a destination, and the system returns the jeepney code(s) to ride, where to board, where to transfer and where to get off, with step-by-step guidance on a map. Administrators keep the route data current.

---

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | **React 18 + Vite** | Component-based UI, fast dev server. Mobile-first commuter app, desktop-first admin panel. |
| Routing (UI) | React Router 6 | One URL per screen. |
| Map | Leaflet + OpenStreetMap | Free, no API key, fits the project budget. |
| Backend | **Node.js + Express** | REST API in JavaScript, same language as the frontend. |
| Database | **MySQL 8** (or MariaDB / XAMPP) | Relational database, as described in Chapter 2 ("administrator-managed relational database"). |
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
        ├── components/     ← reusable UI (CodeBadge, RouteMap, BottomNav, …)
        ├── pages/
        │   ├── Landing.jsx ← landing page (animated jeepney)
        │   ├── commuter/   ← mobile screens (Login, Home, Results, …)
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
- **MySQL**, any one of:
  - **XAMPP** (easiest): start **MySQL** in the XAMPP Control Panel. User is `root`, password is empty.
  - MySQL Community Server + MySQL Workbench.
- **Git**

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

Copy `backend/.env.example` to `backend/.env`, then open it and set your MySQL password:

```bash
copy backend\.env.example backend\.env      # Windows (Command Prompt)
cp backend/.env.example backend/.env        # macOS / Linux / Git Bash
```

```env
DB_USER=root
DB_PASSWORD=          ← leave empty for XAMPP, or type your MySQL password
JWT_SECRET=any-long-random-text
```

### 5. Create the database and sample data

```bash
npm run db:init
```

This creates the `routeit` database, all tables, sample routes, and two accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@routeit.local` | `Admin@123` |
| Commuter | `juan@routeit.local` | `Commuter@123` |

> ⚠️ `db:init` **deletes and recreates** all tables. Run it again whenever you want a clean demo database.

### 6. Run the app

```bash
npm run dev
```

- Landing page: http://localhost:5173
- Commuter app: http://localhost:5173/login (best viewed in the browser's phone view, F12 → device toolbar)
- Admin panel: http://localhost:5173/admin/login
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
| `Could not connect to MySQL` | MySQL isn't running (start it in XAMPP), or `DB_PASSWORD` in `backend/.env` is wrong. |
| `ER_NOT_SUPPORTED_AUTH_MODE` | Your MySQL user uses an old auth plugin. In MySQL Workbench run: `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'yourpassword';` |
| Port 5000 or 5173 is already in use | Change `PORT` in `backend/.env` (and the proxy in `frontend/vite.config.js`). |
| Map is grey | The map needs internet to load OpenStreetMap tiles. |

---

## Final project rubric: where each requirement is

Log in with the demo accounts above. Every item below reads from or writes to MySQL.

| Rubric item | Screen (URL) | What to show the panel | Tables |
|---|---|---|---|
| **Landing page** | `/` | Animated jeepney scene, features, Log In / Register buttons | – |
| **Registration** | Register (`/register`) | Fill in name, email, password → account is created | `users`, `activity_logs` |
| **Login** | Log In (`/login`), Admin Log In (`/admin/login`) | Wrong password shows an error; correct one opens the app | `users`, `activity_logs` |
| **Data entry** (text fields → MySQL) | Admin → Boarding Points → **+ Add Boarding Point** | Type name, landmark hint, street, barangay, click the map → Save | `boarding_points` |
| **Display** (MySQL → UI) | Admin → Routes / Boarding Points; Commuter → Jeepney Codes, Route Results | Lists and search results come from the database | all |
| **Update** | Admin → Boarding Points → click a row → edit → Save (also Edit Route) | Change the landmark hint, save, the table refreshes | `boarding_points` |
| **Delete** | Admin → Routes → **Delete** (also Saved Routes → Remove) | Confirmation dialog, then the row is gone | `jeepney_routes` (+ its `route_stops` via ON DELETE CASCADE) |
| **Transaction** (2 actors) | Admin → User Accounts → select a commuter → **Deactivate / Reactivate / Reset account** | The **Administrator** changes the **Commuter's** account. The commuter is locked out on their next request (try it in a second browser). | `users` + `activity_logs` in one transaction |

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

**Demo script for the transaction:** open the commuter app in a normal window (logged in as Juan) and the admin panel in a private window. Deactivate Juan → in Juan's window, tap any tab → he is logged out. Then open Admin → Activity Logs to show the `ACCOUNT_DEACTIVATE` record written in the same transaction.

---

## Modules (from the Functional Decomposition Diagram, Fig. 3.1–3.3)

| Module | Who | Backend | Frontend pages |
|---|---|---|---|
| Account Management | Commuter, Admin | `auth.controller.js`, `profile.controller.js` | Login, Register, Profile, Admin Login, Admin Profile |
| Route Search Management | Commuter | `search.controller.js` + `services/routeFinder.js` | Home, Route Results, Jeepney Codes |
| Navigation Guidance Management | Commuter | `routeFinder.js → buildSteps()` | Route Details (steps + map), Code Details |
| Saved Routes Management | Commuter | `savedRoutes.controller.js` | Saved Routes |
| Route Data Management | Admin | `admin/routes`, `admin/boardingPoints`, `admin/landmarks` | Routes, Add/Edit Route, Boarding Points, Landmarks & Aliases |
| User and Activity Management | Admin | `admin/users`, `admin/activityLogs`, `services/activityLog.js` | User Accounts, Activity Logs |

> The AI Chatbot module from the FDD is **not included** in this version, by the team's decision.

Out of scope (Project Charter): fare computation, real-time vehicle tracking, native mobile app.

---

## Database design

8 tables (`database/schema.sql`):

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
| `users` | Commuters and admins (`role`), `status` for deactivation, bcrypt `password_hash` |
| `boarding_points` | Places where you board/alight, pinned with latitude/longitude. `is_transfer_point` marks transfer nodes. |
| `jeepney_routes` | Jeepney code (17B, 13C…), name, `vehicle_type` traditional/modern, route path |
| `route_stops` | Ordered stops of each route (`stop_order`). Consecutive stops = graph edges. |
| `landmarks`, `landmark_aliases` | Names commuters actually use ("USC TC", "Fuente", "Ayala") so the search box understands them |
| `saved_routes` | A commuter's saved trip, including a JSON snapshot of the chosen option |
| `activity_logs` | Who did what and when (login, add route, deactivate account…), filtered by date in the admin panel |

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
| POST | `/auth/login` | public | Log in (`portal: "admin"` for admin panel) |
| POST | `/auth/logout` | logged in | Records the logout |
| GET | `/auth/me` | logged in | Current user |
| GET / PUT | `/profile` | logged in | View / update profile and password |
| GET | `/places/suggest?q=` | commuter | Autocomplete for origin/destination |
| GET | `/search/routes?origin=&destination=` | commuter | Route options with steps |
| GET | `/jeepney-routes?q=` | commuter | Search by jeepney code |
| GET | `/jeepney-routes/:code` | commuter | Route path and stops of one code |
| GET / POST | `/saved-routes` | commuter | List / save a route |
| GET / DELETE | `/saved-routes/:id` | commuter | Open / remove a saved route |
| CRUD | `/admin/routes` | admin | Jeepney routes with ordered stops |
| CRUD | `/admin/boarding-points` | admin | Boarding points (map pin) |
| CRUD | `/admin/landmarks` | admin | Landmarks and aliases |
| GET | `/admin/users`, `/admin/users/:id` | admin | List / view accounts |
| PATCH | `/admin/users/:id/status` | admin | Deactivate or reactivate |
| POST | `/admin/users/:id/reset` | admin | Reset account (temporary password) |
| GET | `/admin/activity-logs?from=&to=&action=` | admin | Logs by date range |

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

---

## Sample data disclaimer

The routes, stops and coordinates in `database/seed.sql` are **sample data for development**. Verify every jeepney code and stop against the Cebu City Transport Office / LTFRB route list (LPTRP 2024–2028) during the route data survey, and update them through the admin panel or the seed file.

## Team

<!-- Add member names and roles here -->
