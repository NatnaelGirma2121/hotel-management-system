# Frontend UI — Design & Architecture Notes

## Brand: "Ostley & Marsh Hotels"

The brief didn't name the hotel brand, so one was invented to keep the
design grounded in a real subject rather than generic placeholder copy —
a small, long-running, personal-service hotel group (est. 1948), not a
faceless chain. Every copy decision (hero line, footer copy, FAQ answers)
follows from that positioning: a real front desk, no app-only check-in.

## Design tokens

| Token | Value | Use |
|---|---|---|
| `ink` | `#12181B` | Primary dark — hero, footer, nav, headings |
| `parchment` | `#ECE7DC` | Page background, dark-surface text |
| `brass` | `#B08D57` (`light` `#CBA876` / `dark` `#8C6E42`) | Accent — CTAs, active states, eyebrows |
| `teal` | `#1F3A3D` (`light` `#2C4E52`) | Secondary surfaces, hover states |
| `ember` | `#8A3324` | Reserved for errors/validation only |

**Type**: Fraunces (display serif, headlines only) + Inter (body) + IBM Plex Mono (prices, dates, room numbers, eyebrow labels) — the mono face is doing double duty as both a data face and a nod to hotel signage/typewritten ledgers.

## Signature element: the "tag card"

`.tag-card` in `styles/index.css` — a die-cut luggage-tag shape (CSS `clip-path`), a punched hole (`::before`), and a dashed stitch border (`::after`), in both light (`tag-card`) and dark (`tag-card-dark`) variants. Used for every hotel/room listing card via the shared `<RoomTag />` component, so the motif reads as a system rather than a one-off decoration — it's the one place this design spends its "boldness," per the studio brief's own restraint principle.

## What was deliberately avoided

Per the design skill's own calibration notes: no cream-background + terracotta-accent combo (too close to Claude's own interaction color), no near-black + neon-accent look, no broadsheet/hairline-rule newspaper layout. The palette instead pulls from hotel signage brass, ledger ink, and travel ephemera (luggage tags) — grounded in the subject rather than a generic template.

## Structure

- **`services/api.js`** — single Axios instance. Access token lives in a JS closure variable, never `localStorage`/`sessionStorage` (an XSS bug shouldn't be able to read it). A response interceptor catches `401`s, transparently calls `/auth/refresh` (which reads the httpOnly refresh cookie), retries the original request once, and queues concurrent 401s onto a single in-flight refresh call rather than firing one refresh per failed request.
- **`context/AuthContext.jsx`** — on mount, silently attempts `/auth/refresh` + `/auth/me` before rendering anything auth-gated, so a page reload doesn't bounce a logged-in user to `/login` while the cookie is still valid.
- **`routes/ProtectedRoute.jsx`** / **`RoleRoute.jsx`** — route guards. Explicitly commented as UX-only; the backend's `authenticate`/`authorize` middleware (module 5) is the actual security boundary.
- **`pages/public/`** — every public page from the brief exists and routes correctly: Home, About, Hotels, Rooms, Room Details, Hotel Details (implied by "Rooms" linking somewhere), Gallery, Restaurant, Contact, Login, Register, Forgot/Reset Password, 404.
- **`pages/customer/DashboardOverview.jsx`** — a working, guarded landing page for `/dashboard`; the full customer dashboard (bookings, payment history, wishlist, reviews) is intentionally left for the booking-system module, where there's actual booking data to show.

## Verification

All 28 `.jsx`/`.js` files were compiled with esbuild (`--jsx=automatic`) to confirm valid syntax before delivery — no bundler config was skipped, just isolated per-file transform checks.

## Next step

Module 7: the booking system — search → select room → dates → guest info → payment → confirmation → invoice → email, plus the real customer dashboard (My Bookings, Booking Details, Payment History, Wishlist, Reviews) this module deferred.
