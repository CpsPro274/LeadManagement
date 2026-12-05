# Lead Management System

A centralized, full-stack TypeScript web application for tracking customer enquiries, managing sales leads, scheduling follow-ups, and monitoring pipeline statistics.

- **GitHub Repository:** `<GITHUB_REPO_URL>`
- **Live Application:** `<LIVE_APP_URL>`

---

## Overview

Sales teams often track enquiries in spreadsheets, making follow-up scheduling, status updates, and pipeline visibility difficult. This application replaces spreadsheet workflows with a secure, multi-user Lead Management System backed by Supabase PostgreSQL, Row Level Security (RLS), and Next.js App Router.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19
- **Language:** TypeScript (strict mode, `.ts` / `.tsx`)
- **Styling:** Tailwind CSS v4
- **Database & Auth:** Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **Validation:** Zod
- **Deployment:** Vercel

---

## Features

- **Authentication & Route Protection:** Email/password registration (`/register`) and login (`/login`) using cookie-based Supabase sessions, automatic session refresh in `src/middleware.ts`, and server-side session verification across protected pages and API routes.
- **Live SSR Dashboard (`/dashboard`):** Real-time count cards for Total, New, Follow-up, Converted, and Lost leads scoped to the signed-in user, plus an Upcoming Follow-ups list (next 5 by `follow_up_date`).
- **Lead Management (CRUD):** Create (`/leads/new`), view (`/leads/[id]`), edit (`/leads/[id]/edit`), and delete leads with client-side + server-side Zod validation, inline errors, toast notifications, and an accessible in-page delete confirmation dialog.
- **Server-Side Search, Filter, Sort & Pagination (`/leads`):** Debounced (~400ms) case-insensitive `ilike` search across `full_name`, `email`, and `contact_number`, status filter (`All`, `New`, `Contacted`, `Follow-up`, `Converted`, `Lost`), created-date sorting (`asc` / `desc`), and pagination (`pageSize=10`), all synchronized with URL query parameters.
- **Data Isolation:** Supabase Row Level Security (`auth.uid() = user_id`) enforces strict per-user isolation at the database layer.

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone <GITHUB_REPO_URL>
   cd lead-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a Supabase project & apply the database schema**
   - Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
   - Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
   - Verify the `public.lead_status` enum, `public.leads` table, indexes, `trg_leads_set_updated_at` trigger, and RLS policies are created.

4. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project values in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` (Project Settings → Data API / API URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API Keys → `anon` / publishable key)

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Vercel Deployment Steps

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (no custom build config is required).
3. Add the following **Environment Variables** in Vercel Project Settings (Production & Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy the project and copy the assigned Vercel domain (e.g., `https://your-app.vercel.app`).
5. Update **Supabase Auth Settings** in Supabase Dashboard → **Authentication** → **URL Configuration**:
   - **Site URL:** `https://your-app.vercel.app`
   - **Redirect URLs:** `https://your-app.vercel.app/**`

---

## API Endpoints

Every API route verifies the Supabase session server-side and returns `401` JSON if unauthenticated. Errors follow `{ error: { message, details? } }`.

| Method | Endpoint | Query / Request Body | Success Response | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/leads` | Query: `search`, `status`, `sort` (`asc`\|`desc`), `page`, `pageSize` (default `10`) | `{ data, total, page, pageSize, totalPages }` | `200`, `400`, `401`, `500` |
| `POST` | `/api/leads` | JSON body validated by `createLeadSchema` | `{ data: Lead }` | `201`, `400`, `401`, `500` |
| `GET` | `/api/leads/[id]` | Path param: `id` (UUID) | `{ data: Lead }` | `200`, `400`, `401`, `404`, `500` |
| `PATCH` | `/api/leads/[id]` | Path param: `id` (UUID), partial JSON body validated by `updateLeadSchema` | `{ data: Lead }` | `200`, `400`, `401`, `404`, `500` |
| `DELETE` | `/api/leads/[id]` | Path param: `id` (UUID) | `{ data: { id } }` | `200`, `400`, `401`, `404`, `500` |
| `GET` | `/api/dashboard/stats` | None | `{ data: { total, new, followUp, converted, lost } }` | `200`, `401`, `500` |

---

## Folder Structure

```text
.
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── README.md
├── supabase/
│   └── schema.sql
└── src/
    ├── middleware.ts
    ├── types/
    │   ├── api.ts
    │   ├── database.ts
    │   └── lead.ts
    ├── lib/
    │   ├── api/
    │   │   ├── auth.ts
    │   │   ├── errors.ts
    │   │   └── response.ts
    │   ├── dashboard/
    │   │   └── stats.ts
    │   ├── leads/
    │   │   └── queries.ts
    │   ├── supabase/
    │   │   ├── client.ts
    │   │   ├── env.ts
    │   │   ├── middleware.ts
    │   │   └── server.ts
    │   └── validations/
    │       ├── auth.ts
    │       └── lead.ts
    ├── components/
    │   ├── auth/
    │   │   ├── LoginForm.tsx
    │   │   └── RegisterForm.tsx
    │   ├── layout/
    │   │   ├── AppShell.tsx
    │   │   └── LogoutButton.tsx
    │   ├── leads/
    │   │   ├── DeleteLeadButton.tsx
    │   │   ├── LeadForm.tsx
    │   │   └── LeadsTableClient.tsx
    │   └── ui/
    │       ├── ConfirmDialog.tsx
    │       ├── ErrorFallback.tsx
    │       ├── StatusBadge.tsx
    │       └── ToastProvider.tsx
    └── app/
        ├── globals.css
        ├── layout.tsx
        ├── page.tsx
        ├── error.tsx
        ├── not-found.tsx
        ├── login/page.tsx
        ├── register/page.tsx
        ├── (protected)/
        │   ├── layout.tsx
        │   ├── error.tsx
        │   ├── dashboard/
        │   │   ├── page.tsx
        │   │   └── loading.tsx
        │   └── leads/
        │       ├── page.tsx
        │       ├── loading.tsx
        │       ├── error.tsx
        │       ├── new/page.tsx
        │       └── [id]/
        │           ├── page.tsx
        │           ├── loading.tsx
        │           ├── not-found.tsx
        │           └── edit/
        │               ├── page.tsx
        │               └── loading.tsx
        └── api/
            ├── dashboard/stats/route.ts
            └── leads/
                ├── route.ts
                └── [id]/route.ts
```

---

## SSR and CSR Implementation

- **Server-Side Rendered (SSR):**
  - **Protected Layout (`src/app/(protected)/layout.tsx`):** Reads and validates the Supabase session cookie on the server before rendering the navigation shell, redirecting unauthenticated requests to `/login`.
  - **Dashboard (`src/app/(protected)/dashboard/page.tsx`):** Uses `export const dynamic = "force-dynamic"` to run live PostgreSQL count queries (`Total`, `New`, `Follow-up`, `Converted`, `Lost`) and fetch upcoming follow-ups directly on the server per request, eliminating client fetch waterfalls and ensuring metrics are always up to date.
  - **Lead Detail (`src/app/(protected)/leads/[id]/page.tsx`) & Edit Shell (`src/app/(protected)/leads/[id]/edit/page.tsx`):** Fetches the requested lead on the server via `getOwnedLeadOrNotFound`, returning a native `404` (`notFound()`) immediately if the record does not exist or belongs to another user.
  - **Root Redirect (`src/app/page.tsx`):** Performs a server-side redirect to `/dashboard`.

- **Client-Side Rendered (CSR):**
  - **Leads Table (`src/components/leads/LeadsTableClient.tsx`):** Uses `"use client"` for ~400ms debounced search, status filtering, created-date sorting, pagination, and URL query string synchronization backed by `GET /api/leads`.
  - **Lead Form (`src/components/leads/LeadForm.tsx`):** Handles stateful inputs, real-time client-side Zod validation, inline field errors, API submissions (`POST` / `PATCH`), and toast notifications.
  - **Delete Confirmation (`src/components/leads/DeleteLeadButton.tsx` & `ConfirmDialog.tsx`):** Provides an interactive, keyboard-accessible in-page confirmation modal before calling `DELETE /api/leads/[id]`.
  - **Auth Forms (`LoginForm.tsx` & `RegisterForm.tsx`):** Manage form state, client-side validation, and interactive Supabase Auth requests (`signInWithPassword`, `signUp`).
