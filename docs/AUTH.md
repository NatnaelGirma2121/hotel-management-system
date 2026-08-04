# Authentication — Design Notes

## Token strategy

- **Access token** (JWT, 15 min default) — sent in `Authorization: Bearer <token>` on every request. Read by `authenticate` middleware, never touches a cookie.
- **Refresh token** (JWT, 7 days default) — set as an **httpOnly, `sameSite=strict` cookie**, scoped to `/api/v1/auth` only. Never readable from JS, so it survives an XSS bug in the frontend that a `localStorage`-stored token would not.
- The refresh token is also **hashed with SHA-256 and stored on the `User` row**. On `/auth/refresh`, the incoming token is hashed and compared to the stored hash — if they don't match (already rotated, or forged), the request is rejected. Every successful refresh **rotates** the token (new one issued, new hash stored), so a stolen refresh token stops working the next time the legitimate user refreshes.
- Logging out, resetting a password, or changing a password all clear/replace the stored refresh token, invalidating any existing session.

## Password handling

- Hashed with **bcrypt, 12 salt rounds**.
- Password policy (min 8 chars, 1 uppercase, 1 number) enforced by the Zod schema, not by a DB constraint — keeps the rule in one place and easy to change.

## Enumeration protection

- `login` returns the **same error message** ("Invalid email or password") whether the email doesn't exist or the password is wrong.
- `forgotPassword` **always returns success**, whether or not the email is registered — an attacker can't use it to check which emails have accounts. The reset email is only actually sent if the user exists.

## RBAC

- `authenticate` — verifies the JWT, loads the user, attaches `req.user = { id, role, email }`.
- `authorize(...roles)` — call after `authenticate`; 403s if `req.user.role` isn't in the allow-list.
- Applied to Hotels/Rooms in this module:
  - Hotel create/update/delete → `ADMIN` only.
  - Room create/delete → `ADMIN`, `MANAGER` (inventory-level changes).
  - Room update → `ADMIN`, `MANAGER`, `RECEPTIONIST` (receptionists flip status to `CLEANING`/`MAINTENANCE`/etc. day-to-day, but shouldn't add or remove rooms from inventory).

## Email verification & reset tokens

- Both are random 32-byte tokens (`crypto.randomBytes`), **not** JWTs — they're single-purpose, single-use, and stored directly on the user row (reset token stored hashed + with an expiry; verify token stored plain since it's not a credential, just a one-time link confirming inbox ownership).
- Reset tokens expire after 1 hour (`resetTokenExpires`), checked at the DB query level (`gt: new Date()`), and are cleared after use whether successful or not.
- Email sending goes through `utils/email.js`; if `SMTP_HOST` isn't configured (e.g. local dev), it logs the email to the console instead of failing, so the whole auth flow is testable without a real mail server.

## What's deliberately deferred

- **Access-token revocation** (e.g. "log out this device only" across multiple sessions) would need a per-session refresh-token table instead of a single `refreshToken` column on `User`. Fine for a v1 — noted here in case multi-device session management becomes a requirement.
- **Rate limiting** on auth routes uses the general `authLimiter` (10 requests / 15 min) from module 4 — already wired onto `/register`, `/login`, `/forgot-password`.

## Next step

Module 6: the frontend UI — public pages, layout/navigation, and routing, wired to this auth API (`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/me`) via an `AuthContext` and an Axios instance with automatic access-token refresh on 401.
