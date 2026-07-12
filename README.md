# TransitOps - Smart Transport Operations Platform

A modern transport operations management system built with Next.js 15, Prisma, PostgreSQL, and Shadcn UI.

## Tech Stack

- **Next.js 15** (App Router, JavaScript)
- **Shadcn UI** + **Tailwind CSS**
- **Prisma ORM** + **PostgreSQL**
- **NextAuth** (Credentials) + **bcryptjs**
- **React Hook Form** + **Zod**
- **Recharts** + **Lucide Icons**

## Prerequisites

- Node.js 18+
- PostgreSQL running locally

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update your PostgreSQL connection:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/transitops"
AUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Create database

```sql
CREATE DATABASE transitops;
```

### 4. Run migrations & seed

```bash
npm run db:migrate
npm run db:seed
```

### 5. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Default Login

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@transitops.com | admin123 |
| Fleet Manager | fleet@transitops.com | fleet123 |
| Dispatcher | dispatch@transitops.com | dispatch123 |
| Safety Officer | safety@transitops.com | safety123 |
| Financial Analyst | finance@transitops.com | finance123 |

## Features

- **RBAC** — Admin, Fleet Manager, Dispatcher, Safety Officer, Financial Analyst
- **Vehicles** — Full CRUD with status tracking
- **Drivers** — License expiry alerts and safety scores
- **Trips** — Draft → Dispatched → Completed workflow with business rules
- **Maintenance** — Auto vehicle status management
- **Fuel & Expenses** — Operational cost tracking
- **Dashboard** — KPIs, charts, recent activity
- **Reports** — Fuel efficiency, fleet utilization, ROI, CSV/PDF export

## Business Rules

- Unique vehicle registration numbers
- Retired/in-shop/on-trip vehicles cannot be assigned
- Expired/suspended/on-trip drivers cannot be assigned
- Cargo weight cannot exceed vehicle capacity
- Dispatch/complete/cancel trips auto-update vehicle & driver status
- Maintenance open/close auto-updates vehicle status

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed sample data |
| `npm run db:studio` | Open Prisma Studio |
