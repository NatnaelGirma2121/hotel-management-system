# Hotel Management System — Architecture Overview

## 1. Stack

| Layer      | Choice                                                        |
|------------|----------------------------------------------------------------|
| Frontend   | React 18 + Vite, React Router, Tailwind CSS, React Hook Form, Framer Motion, Recharts, Axios |
| Backend    | Node.js + Express.js                                            |
| Database   | PostgreSQL via Prisma ORM                                        |
| Auth       | JWT (access + refresh), bcrypt, RBAC middleware                  |
| Media      | Cloudinary                                                       |
| Payments   | Stripe (primary), Chapa (local), Telebirr (optional)              |
| Deploy     | Vercel (frontend), Render (backend), Render/Neon (Postgres)      |

## 2. High-Level Architecture

```
                        ┌─────────────────────┐
                        │      Client (SPA)    │
                        │  React + Vite + RTR  │
                        └──────────┬───────────┘
                                   │ HTTPS / JSON
                                   ▼
                        ┌─────────────────────┐
                        │   Express API Layer  │
                        │  routes → controllers│
                        └──────────┬───────────┘
                                   │
                 ┌─────────────────┼─────────────────┐
                 ▼                 ▼                 ▼
          ┌─────────────┐  ┌──────────────┐  ┌───────────────┐
          │  services/   │  │ middlewares/ │  │  validators/  │
          │ (business    │  │ (auth, RBAC, │  │ (Zod/Joi      │
          │  logic)      │  │  rate-limit) │  │  schemas)     │
          └──────┬───────┘  └──────────────┘  └───────────────┘
                 ▼
          ┌─────────────┐        ┌──────────────┐
          │ Prisma ORM   │───────▶│  PostgreSQL  │
          └─────────────┘        └──────────────┘

  External integrations (via services/): Cloudinary, Stripe/Chapa, SMTP/email queue
```

## 3. Backend Layering (Clean Architecture)

- **routes/** — pure route definitions, wire URL + HTTP verb to a controller. No logic.
- **controllers/** — parse request, call service, shape response. No direct DB access.
- **services/** — all business logic (booking rules, pricing, availability checks). Talk to Prisma directly. Framework-agnostic — testable in isolation.
- **middlewares/** — `authenticate`, `authorize(role)`, `rateLimiter`, `errorHandler`, `validateRequest`.
- **validators/** — request-shape schemas, run inside `validateRequest` middleware before hitting a controller.
- **jobs/** — scheduled/background work (e.g. auto-expire unpaid reservations, nightly report emails).
- **sockets/** — real-time events (e.g. live room-status updates on the front desk dashboard) — optional/phase-2.

Request lifecycle: `route → validateRequest → authenticate → authorize → controller → service → Prisma → response`

## 4. Frontend Layering

- **pages/** — route-level screens, split by audience: `public/`, `customer/`, `admin/`.
- **features/** — self-contained domain slices (e.g. `booking/`, `rooms/`, `reviews/`) each owning its own components, hooks, and API calls — avoids one giant `components/` dumping ground.
- **components/common | ui | layout** — shared presentational building blocks (buttons, cards, modals, navbar, sidebar).
- **context/** — global state: `AuthContext`, `ThemeContext` (dark mode), `BookingContext` (in-progress reservation flow).
- **hooks/** — reusable logic (`useAuth`, `usePagination`, `useDebouncedSearch`).
- **services/** — Axios instance + one file per API resource (`hotels.api.js`, `bookings.api.js`, …), so components never call `axios` directly.
- **routes/** — `ProtectedRoute` / `RoleRoute` wrappers + the route table.

## 5. RBAC Model

Four roles stored on the `User` table: `GUEST`, `RECEPTIONIST`, `MANAGER`, `ADMIN`.
`authorize(...roles)` middleware checks `req.user.role` against an allow-list per route. Frontend mirrors this with a `RoleRoute` wrapper and conditional nav rendering — but **all real enforcement happens server-side**; the frontend check is UX-only.

## 6. Build Order (matches the deliverables list)

1. ✅ Architecture (this doc)
2. ✅ Folder structure (scaffolded)
3. Database schema (Prisma models: Users, Hotels, Rooms, Bookings, Payments, Reviews, Employees, Amenities, RoomImages, Invoices, Notifications, AuditLogs)
4. Backend API (Express app, error handling, base CRUD for Hotels/Rooms)
5. Authentication (JWT + refresh + bcrypt + RBAC middleware)
6. Frontend UI (public pages, layout, routing)
7. Booking system (search → hold → pay → confirm flow)
8. Payment integration (Stripe first, Chapa second)
9. Admin dashboard (analytics, management CRUD screens)
10. Testing (unit for services, integration for API routes)
11. Deployment (Vercel + Render + env config)

We proceed one module at a time, each fully working before the next starts, per the brief.
