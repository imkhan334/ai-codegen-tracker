# Joblogic AI Code Gen Impact Tracker

A clean, internal web app to track and measure the impact of AI code generation tools across engineering teams. Aligned with **Vista Equity's AI Impact Metrics Framework** — measuring Utilization, Productivity, and Business impact.

## Features

- **Vista Dashboard** — Three-pillar view designed for executive reporting (Utilization, Productivity, Business Impact)
- **Log Task** — Manual task-level tracking with real-time productivity gain preview
- **All Entries** — Sortable, filterable table with inline edit/delete
- **Platform Snapshots** — Weekly telemetry from GitHub Copilot and Claude Code dashboards
- **Export** — CSV downloads for tasks, snapshots, and a Vista Summary Report

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Backend | Node.js + Express + TypeScript (tsx) |
| Database | SQLite via Prisma ORM |
| Dev runner | concurrently |

## Quick Start

### 1. Install dependencies

```bash
# From the project root
npm install                    # root (installs concurrently)
npm install --prefix backend   # backend deps
npm install --prefix frontend  # frontend deps
```

Or all at once:

```bash
npm run install:all
```

### 2. Configure environment

The backend `.env` is already created with defaults. To customise:

```bash
# backend/.env
PORT=3001
HOURLY_RATE_GBP=50         # Used for cost savings calculations on the dashboard
COPILOT_SEAT_COST_USD=19   # Copilot Business seat cost per user/month
DATABASE_URL=file:./prisma/dev.db
```

### 3. Set up the database

The database is already initialised with migrations and seed data if you followed the setup above. If starting fresh:

```bash
cd backend
npx prisma migrate dev --name init   # Creates the SQLite DB and tables + seeds
```

To reseed (resets all data):

```bash
npm run seed --prefix backend
```

### 4. Start development servers

```bash
# From root — starts backend (:3001) and frontend (:5173) together
npm run dev
```

Visit **http://localhost:5173**

## Seed Data

The database is pre-seeded with:
- **5 tasks** from the Automation team (Hamza and Ali) covering test generation, refactoring, documentation, and debugging
- **4 platform snapshots** covering 2 weeks (2026-03-10 and 2026-03-17) for both GitHub Copilot and Claude Code

This gives the Vista Dashboard populated metrics on first load.

## Where to Find Platform Data

### GitHub Copilot
1. Go to **github.com**
2. Navigate to your **Organisation**
3. Click **Insights → Copilot usage**
4. *(Requires org admin access)*

### Claude Code
1. Go to **claude.ai/analytics/claude-code**
2. *(Requires team or enterprise admin access)*

Log the numbers from each dashboard weekly in the **Platform Snapshots** page.

## Project Structure

```
ai-codegen-tracker/
├── package.json              # Root — runs both servers
├── .env.example
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                  # Backend env vars (not committed)
│   ├── prisma/
│   │   ├── schema.prisma     # Task, PlatformSnapshot, WeeklySummary models
│   │   ├── seed.ts           # Seed script with sample data
│   │   └── dev.db            # SQLite database file (created after migrate)
│   └── src/
│       ├── index.ts          # Express app entry point
│       ├── lib/
│       │   └── prisma.ts     # Prisma client singleton
│       └── routes/
│           ├── tasks.ts      # CRUD for tasks
│           ├── snapshots.ts  # CRUD for platform snapshots
│           ├── dashboard.ts  # Aggregated metrics + trends
│           └── export.ts     # CSV export endpoints
└── frontend/
    ├── vite.config.ts        # Vite + Tailwind v4 + proxy to :3001
    ├── tailwind.config.js    # (not needed for Tailwind v4)
    └── src/
        ├── App.tsx            # Routes
        ├── types/index.ts     # TypeScript interfaces
        ├── api/client.ts      # Typed fetch wrappers
        ├── components/
        │   ├── Layout.tsx
        │   ├── Sidebar.tsx
        │   ├── MetricCard.tsx
        │   ├── ProgressBar.tsx
        │   └── TrendLineChart.tsx
        └── pages/
            ├── VistaDashboard.tsx
            ├── LogTask.tsx
            ├── AllEntries.tsx
            ├── PlatformSnapshots.tsx
            └── Export.tsx
```

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks (`?team=&developer=&tool=&status=&from=&to=`) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/developers` | Unique developer names |
| GET | `/api/snapshots` | List snapshots (`?platform=&from=&to=`) |
| POST | `/api/snapshots` | Create snapshot |
| PUT | `/api/snapshots/:id` | Update snapshot |
| DELETE | `/api/snapshots/:id` | Delete snapshot |
| GET | `/api/dashboard` | Aggregated Vista metrics |
| GET | `/api/dashboard/trends` | Weekly trend data for charts |
| GET | `/api/export/csv` | Tasks CSV |
| GET | `/api/export/snapshots-csv` | Snapshots CSV |
| GET | `/api/export/vista-report` | Vista executive summary CSV |

## Future Improvements

- Connect directly to the **GitHub Copilot Metrics API** (`/orgs/{org}/copilot/metrics`) to auto-populate snapshots
- Connect to the **Claude Code Analytics API** when available
- Add authentication (e.g. Cloudflare Access or simple token) for wider deployment
- Email/Slack weekly report summary
