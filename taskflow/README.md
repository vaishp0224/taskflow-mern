# TaskFlow — MERN Task Manager

TaskFlow is a small single-workspace application for organizing personal or team-project tasks. It replaces scattered to-do notes with a dashboard, task status tracking and a searchable list.

## Features
- Create, edit and delete tasks with a title, optional description, priority and due date.
- Move tasks between Pending, In progress and Completed.
- Search by title or description; filter by status and priority; sort by newest, due date or priority.
- View live counts and completion progress; identify overdue unfinished tasks.
- Responsive layout, loading/empty states, form validation and API error messages.
- Persist tasks in MongoDB using the production server.

## Quick start (Windows, macOS, Linux)

Requirements: Node.js 22 LTS or newer, npm, and a MongoDB connection (local MongoDB Community Server or MongoDB Atlas).

1. Extract this ZIP, open the **taskflow** folder in VS Code, and run:
   ```shell
   npm ci
   ```
2. Create `server/.env` by copying `server/.env.example`. In PowerShell:
   ```powershell
   Copy-Item server/.env.example server/.env
   ```
   Bash/macOS:
   ```bash
   cp server/.env.example server/.env
   ```
3. If MongoDB is installed and running locally, leave the URI unchanged. Otherwise use your Atlas database connection string for `MONGODB_URI`; ensure your database user and network access settings permit the connection. Never commit your actual `.env` file.
4. In one VS Code terminal:
   ```shell
   npm run server
   ```
5. In a second terminal:
   ```shell
   npm run client
   ```
6. Open http://localhost:5173. API health: http://localhost:5000/api/health.

If the API cannot connect, check MongoDB is running, that the URI is correct, and that port 5000 is free. The client uses the Vite proxy on port 5173 to reach the API.

### Production-style local run
After configuring the environment and MongoDB, run:
```shell
npm run build
npm start
```
Open http://localhost:5000. Express serves the built React application and API on the same port.

### Short runnable demonstration (no database required)
This is an explicitly temporary fixture, not the production MongoDB workflow:
```shell
npm run build
node server/support/preview.js
```
Open http://127.0.0.1:5050 to see a populated dashboard. Try creating a task, changing its status, filtering, editing and deleting it. The fixture resets when restarted. See [demo walkthrough](docs/DEMO.md) for a recording checklist. The screenshots below were captured from the actual MongoDB-backed app during verification.

## Screenshots

**Dashboard** — sample tasks stored in MongoDB 7.0.14.

![TaskFlow desktop dashboard](docs/dashboard.png)

**Task creation**

![Create task form](docs/create-task.png)

[Mobile screenshot](docs/mobile.png)

## Technologies and architecture
- React 18 and Vite: components, hooks, local UI state, build and development proxy.
- Node.js and Express: REST API, request middleware and consistent JSON error responses.
- MongoDB and Mongoose: schema, validation, timestamps and persistence.
- CSS: responsive dashboard and accessible form labels.
- Node built-in test runner: validation tests and isolated API workflow tests.

```
Browser (React UI)
    |
    | HTTP JSON /api/tasks
    v
Express routes --> task validation --> Mongoose model --> MongoDB
    |
    +--> JSON responses and centralized error handling
```

```
taskflow/
├── client/
│   ├── src/
│   │   ├── main.jsx         # Dashboard, editor, filter logic
│   │   ├── api.js           # Fetch wrapper
│   │   └── styles.css       # Responsive layout
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── index.js         # Database connection / startup
│   │   ├── app.js           # Express middleware and routing
│   │   ├── models/Task.js   # Mongoose schema
│   │   ├── routes/tasks.js  # CRUD endpoints
│   │   └── services/taskValidation.js
│   ├── test/                # Automated validation and API tests
│   ├── support/             # In-memory test and demo fixtures
│   └── .env.example
├── docs/
├── package.json
└── package-lock.json
```

### Data model
| Field | Type | Rules |
|---|---|---|
| _id | ObjectId | Automatically generated |
| title | String | Required; trimmed, max 120 characters |
| description | String | Optional; max 1,000 characters |
| status | Enum | pending, in-progress, completed |
| priority | Enum | low, medium, high |
| dueDate | String/null | Optional, calendar date YYYY-MM-DD |
| createdAt, updatedAt | Date | Automatic Mongoose timestamps |

A date-only string avoids timezone shifts when showing deadlines. The API validates calendar dates and ignores unrecognized properties. Updates use an explicit allowlist rather than assigning raw request bodies.

### API reference
| Method | Path | Result |
|---|---|---|
| GET | /api/health | Server health |
| GET | /api/tasks | List tasks; optional q, status, priority filters |
| POST | /api/tasks | Create task (201) |
| PATCH | /api/tasks/:id | Update provided fields (200) |
| DELETE | /api/tasks/:id | Remove task (204) |

Typical POST/PATCH JSON:
```json
{
  "title": "Prepare project demo",
  "description": "Review the important workflows",
  "priority": "high",
  "status": "pending",
  "dueDate": "2026-12-21"
}
```

Invalid input returns 400, a missing task returns 404, oversized bodies return 413, and unexpected failures return a generic 500 response. The React client displays error messages and updates state only after a successful API response.

## Testing
```shell
npm test
npm run build
```
Verification on 20 December 2026: all 8 automated tests passed and the Vite production build succeeded. The isolated API test uses an injected in-memory model. Separately, the production Express/Mongoose application was connected to a temporary MongoDB 7.0.14 database and browser-tested with seeded sample tasks. Create, edit, status change, search, filtering, refresh persistence and delete succeeded. A separate Mongoose query confirmed the five demo records remained and the deleted test task was absent. See [verification results and repeatable checklist](docs/TESTING.md).

## Known limitations
- Intended for one trusted workspace; no accounts, authentication or per-user authorization. Do not expose publicly with real private data.
- No pagination, live collaboration, reminders, or recurring tasks.
- Filters in the dashboard operate on the loaded collection; API also supports filters. A larger deployment should add server-side pagination and search indexing.
- Concurrent edits use last-write-wins; no conflict resolution.
- MongoDB 7.0.14 and the primary browser workflows were verified in a temporary local environment. The reviewer must configure their own database connection; hosted Atlas access, failure scenarios and every browser/device combination were not independently verified.

## Code0 development experience
The assessment requires genuine use of the Code0 VS Code extension. The supplied source was AI-assisted; no claim is made that Code0 has already been used. Complete the activities and record the actual prompts, independent checks, and outcomes in [docs/CODE0_LOG.md](docs/CODE0_LOG.md). After completing them, summarize your actual experience here before submitting. The Code0 requirement remains open; this is not represented as completed.

## Submission
After understanding the implementation, completing Code0 activities and testing against MongoDB, publish the extracted folder (not its ZIP and not node_modules) to a public GitHub repository. Keep credentials out of version control. See [docs/SUBMISSION.md](docs/SUBMISSION.md).
