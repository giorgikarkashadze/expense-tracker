# 💰 Expense Tracker

A full-stack expense tracking and budgeting app.

- **Client:** React 18 + Vite, React Router, Axios, Recharts
- **Server:** Node.js + Express, Prisma ORM, JWT auth, Zod validation
- **Database:** SQLite by default (zero setup) — easy switch to PostgreSQL/MySQL

## Features

| # | Feature | Where |
|---|---------|-------|
| 1 | **Registration & login** — unique username + email, password rules (8+ chars, upper, lower, number, special), JWT sessions, login with username *or* email | `server/src/controllers/auth.controller.js`, `client/src/pages/Login.jsx`, `Register.jsx` |
| 2 | **Expense tracking** — add / edit / delete, categorize, assign to a budget, filter by text, category, budget and date range | `expense.controller.js`, `client/src/pages/Expenses.jsx` |
| 3 | **Dashboard** — current budget, remaining, % spent, recent expenses, category breakdown (chart + allocated vs spent), top expense day of the last week | `server/src/services/dashboard.service.js`, `client/src/pages/Dashboard.jsx` |
| 4 | **Budget management** — create / update / delete budgets with monthly income, start/end date and category % allocations that **must sum to 100%** (checked on both client and server) | `budget.controller.js`, `validators/budget.schema.js`, `client/src/pages/BudgetFormPage.jsx` |

## Quick start

Requirements: **Node.js 18.18+** (20 LTS or 22 recommended).

```bash
# 1. Create the server env file
cp server/.env.example server/.env        # Windows PowerShell: copy server\.env.example server\.env

# 2. Install everything + create the database
npm run setup

# 3. (optional) Add demo data  →  login: demo / Demo@1234
npm run db:seed

# 4. Run API + React together
npm run dev
```

- React app: http://localhost:5173
- API: http://localhost:5000/api (Vite proxies `/api` → Express, so no CORS setup needed)

## Scripts (run from the project root)

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts server (auto-restart) and client (hot reload) together |
| `npm run dev:server` / `npm run dev:client` | Start one side only |
| `npm run db:migrate` | Apply Prisma schema changes to the database |
| `npm run db:seed` | Insert demo user, budget and expenses |
| `npm run db:studio` | Open Prisma Studio (DB browser) |
| `npm run db:reset` | Drop & recreate the database |
| `npm run build` | Production build of the client |

## Project structure

```
expense-tracker/
├── .vscode/                 # Recommended extensions, debug configs, tasks
├── package.json             # npm workspaces + root scripts
├── server/
│   ├── .env.example
│   ├── api.http             # Ready-made requests (VS Code "REST Client" extension)
│   ├── prisma/
│   │   ├── schema.prisma    # User, Category, Budget, BudgetAllocation, Expense
│   │   └── seed.js
│   └── src/
│       ├── index.js         # Starts the server
│       ├── app.js           # Express app (middleware + routes)
│       ├── config/          # env vars, default categories
│       ├── lib/prisma.js    # Prisma client
│       ├── middleware/      # auth (JWT), validate (Zod), errorHandler
│       ├── validators/      # Zod schemas for auth, expenses, budgets
│       ├── routes/          # /api/auth, /expenses, /budgets, /categories, /dashboard
│       ├── controllers/     # Request handlers
│       ├── services/        # Budget summaries, dashboard aggregation
│       └── utils/
└── client/
    ├── vite.config.js       # Dev proxy to the API
    └── src/
        ├── main.jsx / App.jsx   # Entry + routes
        ├── api/             # Axios instance + API functions
        ├── context/         # AuthContext (user, login, logout)
        ├── hooks/           # useFetch
        ├── components/
        │   ├── layout/      # Sidebar layout, ProtectedRoute
        │   ├── common/      # FormField, Modal, ProgressBar, Alert…
        │   ├── dashboard/   # StatCard, CategoryBreakdown, WeeklyChart, RecentExpenses
        │   ├── expenses/    # ExpenseForm, ExpenseTable, ExpenseFilters
        │   └── budgets/     # BudgetCard, AllocationEditor
        ├── pages/           # Login, Register, Dashboard, Expenses, Budgets, BudgetFormPage
        ├── utils/           # Formatting + client-side validation
        └── styles/index.css
```

## API overview

All routes are under `/api`. Everything except `/auth/register`, `/auth/login` and `/health` needs `Authorization: Bearer <token>`.

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/auth/register` | `{ username, email, password }` → `{ token, user }` |
| POST | `/auth/login` | `{ identifier, password }` → `{ token, user }` |
| GET | `/auth/me` | Current user |
| GET | `/categories` | Expense categories |
| GET | `/dashboard` | Budget summary, recent expenses, breakdown, last-7-days |
| GET/POST | `/expenses` | List (`?search=&categoryId=&budgetId=&from=&to=`) / create |
| GET/PUT/DELETE | `/expenses/:id` | Read / update / delete |
| GET/POST | `/budgets` | List (with spending summary) / create |
| GET/PUT/DELETE | `/budgets/:id` | Read / update / delete |

Validation errors return `400` with `{ message, errors: { field: "message" } }`.

## Business rules

- Budget allocations must add up to exactly **100%**; each category once; end date after start date.
- An expense assigned to a budget must fall **within the budget's period**.
- Deleting a budget keeps its expenses (they become unassigned).
- "Current budget" on the dashboard = the budget whose period includes today (falls back to the latest one).
- Budget amount = monthly income; spent = sum of expenses assigned to that budget.

## Switching to PostgreSQL

1. In `server/prisma/schema.prisma` set `provider = "postgresql"`.
2. In `server/.env` set `DATABASE_URL="postgresql://user:password@localhost:5432/expense_tracker"`.
3. Delete `server/prisma/migrations` (if it exists) and run `npm run db:migrate`.

## Debugging in VS Code

- **Run and Debug → "Debug API (server)"** — set breakpoints in any server file.
- **Terminal → Run Build Task** (Ctrl+Shift+B) runs `npm run dev`.
- Open `server/api.http` and click **Send Request** above each request (needs the REST Client extension).
