# Booking System — Design Notes

## The core problem: two guests, one room, same night

The brief's booking workflow is Search → Select Room → Dates → Guest Info → Payment → Confirmation → Invoice → Email. This module builds everything up through booking creation as `PENDING`; the payment step (and the transition to `CONFIRMED` + invoice generation) is module 8, since that's where a real payment provider is wired in.

The one piece that has to be bulletproof is: **two people can't successfully book the same room for overlapping dates**, even if their requests land at the same instant.

`bookingService.create` handles this by running the conflict check and the insert **inside a single Postgres `SERIALIZABLE` transaction**:

```js
prisma.$transaction(async (tx) => {
  // check for an overlapping PENDING/CONFIRMED/CHECKED_IN booking
  // create the new booking
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
```

Under `SERIALIZABLE`, if two concurrent transactions would produce a result that couldn't happen in some serial ordering, Postgres aborts one of them with a serialization failure (error `40001`) rather than letting both succeed. The service catches that and turns it into an ordinary `409 Conflict` ("someone just booked this"), so the failure mode is a normal API error, not a crash or (worse) a silent double-booking.

## Booking status lifecycle

```
PENDING → CONFIRMED → CHECKED_IN → CHECKED_OUT
   │           │
   └────→ CANCELLED    (guest or staff, any time before CHECKED_OUT)
               │
               └────→ NO_SHOW   (staff only)
```

- Created as `PENDING` — a held room, not yet paid for.
- `CONFIRMED` is set by the payment webhook (module 8) on successful charge, or manually by staff (`PATCH /bookings/:id/status`) — e.g. for a phone/walk-in booking taken with cash at the desk.
- Only the booking's owner or staff (`ADMIN`/`MANAGER`/`RECEPTIONIST`) can view or cancel a booking — enforced in the service, not just the route, so it holds even if called from elsewhere later.

## Endpoints

| Method | Path | Who | What |
|---|---|---|---|
| POST | `/bookings` | any authenticated user | create a `PENDING` booking |
| GET | `/bookings/mine` | any authenticated user | their own bookings, paginated |
| GET | `/bookings/:id` | owner or staff | full booking detail |
| PATCH | `/bookings/:id/cancel` | owner or staff | cancel + cancellation email |
| GET | `/bookings` | staff | all bookings, paginated, filterable by status |
| PATCH | `/bookings/:id/status` | staff | move through CONFIRMED/CHECKED_IN/CHECKED_OUT/NO_SHOW |

## Frontend

- `pages/customer/BookRoom.jsx` — the 3-step flow (Dates → Guest details → Review). This is the one place in the whole UI where a numbered step indicator is used, because it's a real, ordered sequence the guest has to move through — everywhere else in the design, numbering was deliberately avoided as decoration.
- `pages/customer/MyBookings.jsx` / `BookingDetails.jsx` — the real dashboard pages this module owed from module 6, replacing the placeholder.
- Booking creation surfaces the backend's `409` (room just taken) as a plain-language error on the review step rather than a generic failure message.

## Deliberately deferred to module 8

- Turning `PENDING` → `CONFIRMED` automatically (currently only staff can do this manually, or it stays `PENDING` until a payment module exists)
- Invoice generation (the `Invoice` model exists in the schema but nothing writes to it yet)
- The actual payment step in the `BookRoom` flow — right now "Confirm booking" creates the hold and takes the guest straight to the booking page, which is honest about being unpaid

## Next step

Module 8: payment integration — Stripe first, then Chapa. This is where `PENDING` bookings become `CONFIRMED`, invoices get generated, and the booking flow's "Confirm booking" step actually collects payment before redirecting.
