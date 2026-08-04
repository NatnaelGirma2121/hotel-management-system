# Admin Dashboard — Design Notes

## New backend surface this module adds

| Domain | Endpoints | Who |
|---|---|---|
| Reports | `GET /reports/overview` | ADMIN, MANAGER |
| Employees | full CRUD at `/employees` | ADMIN only (HR data) |
| Reviews | `POST /reviews` (guest submit), `GET /reviews` + `PATCH /:id/moderate` + `DELETE /:id` (moderation) | Guest / ADMIN |
| Customers | `GET /users/customers` | ADMIN, MANAGER |
| Payments ledger | `GET /payments` | ADMIN, MANAGER |

## `/reports/overview` — one call, one payload

The dashboard's landing page needs six different shapes of data (revenue, daily bookings, occupancy, popular rooms, customer growth, payment stats). Rather than six round trips, `reportService.overview()` runs them as **one batch of parallel Prisma queries** (`Promise.all`) and returns a single combined object. Each time series is explicitly **zero-filled** for months/days with no data — a month with zero revenue shows `0`, not a gap in the array — so the frontend chart never has to guess whether a missing point means "no data" or "didn't load."

Occupancy is computed as a simple snapshot (`rooms currently OCCUPIED or RESERVED / total rooms`) rather than a date-range room-night calculation — noted here because a more accurate "occupancy over the last 30 days" metric would need to reconstruct room-state history day-by-day, which nothing currently logs. The `AuditLog` table from the schema could support that later.

## Reviews: submission is separate from moderation, on purpose

A guest can only review a booking they own, and only **after `CHECKED_OUT`** — enforced in `reviewService.create`, not just suggested by the UI. Every new review starts `PENDING` and is invisible on the public hotel page (`hotelService.getById` already filtered to `status: APPROVED` back in module 4, before reviews even existed as a writable resource — that filter is what makes moderation meaningful). Only `ADMIN` can approve/reject/delete, matching the brief's "Administrators can approve reviews, delete inappropriate reviews."

## Employees are provisioned, not self-registered

`employeeService.create` makes both the `User` (with a staff `role`) and the `Employee` record in one call, with `isEmailVerified: true` set immediately — a receptionist or manager doesn't go through the guest email-verification flow, because an admin vouching for them at creation time **is** the verification. "Deleting" an employee doesn't hard-delete: it sets `EmploymentStatus.TERMINATED` and deactivates the underlying `User` (`isActive: false`), which is what makes existing bookings/audit trail tied to that staff member stay intact instead of cascading away.

## Frontend: a second, separate shell

`AdminLayout` is a sidebar-based layout, deliberately **not** wrapped in the public `MainLayout` (no navbar/footer) — an admin console and a hotel's public marketing site shouldn't look like the same product. It's mounted as its own route tree in `App.jsx`, guarded by `RoleRoute allow={["ADMIN","MANAGER"]}` at the top, with `Employees` and `Reviews` further restricted to `ADMIN` only — both in the route tree and in which sidebar links even render — matching the backend's `authorize("ADMIN")` on those two domains exactly, so the UI never offers a link that would just 403.

Every admin list page (Hotels, Rooms, Bookings, Payments, Customers, Employees, Reviews) is read-and-transition focused — status changes, approve/reject, delete/deactivate — rather than full create/edit forms for every entity. The brief's "create hotel", "add room" style forms would reuse the exact same validated `POST`/`PUT` endpoints these list pages already call for reads; they're a natural next increment on top of this module rather than a gap in the API itself.

## Next step

Module 10: testing — unit tests for the service layer (especially the booking overlap logic and payment finalization idempotency) and integration tests for the API routes.
